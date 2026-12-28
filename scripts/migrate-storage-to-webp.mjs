/**
 * One-time migration script for Supabase Storage images.
 * Downloads non-WebP images referenced in Supabase tables (`products`, `categories`),
 * converts them to WebP with `sharp` (quality 80, max width 1600px, effort 5),
 * uploads the `.webp` copy to the same bucket (keeping original files untouched),
 * and updates the image URL column in the database.
 *
 * Usage (run locally, NEVER expose service key in frontend code):
 *   SUPABASE_URL="https://YOUR_PROJECT.supabase.co" \
 *   SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY" \
 *   npm run images:migrate-storage
 *
 * Optional flags:
 *   --dry-run   Inspect what would be migrated without uploading or updating rows.
 *   --bucket=product-images
 */

import 'dotenv/config';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const bucketArg = args.find((a) => a.startsWith('--bucket='));
const BUCKET = bucketArg ? bucketArg.split('=')[1] : process.env.SUPABASE_STORAGE_BUCKET || 'product-images';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    'Missing required env vars. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running this script.'
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const TABLES = [
  { name: 'products', urlColumn: 'image_url' },
  { name: 'categories', urlColumn: 'image_url' },
];

function extractBucketPath(publicUrl, bucket) {
  if (!publicUrl || typeof publicUrl !== 'string') return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
}

function isConvertibleNonWebp(storagePath) {
  return /\.(jpe?g|png)$/i.test(storagePath);
}

function toWebpPath(storagePath) {
  return storagePath.replace(/\.(jpe?g|png)$/i, '.webp');
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function migrateTable({ name, urlColumn }) {
  const { data: rows, error } = await supabase.from(name).select(`id, ${urlColumn}`);
  if (error) {
    console.warn(`[${name}] Skipped (${error.message})`);
    return { scanned: 0, migrated: 0, alreadyWebp: 0, external: 0, savedBytes: 0 };
  }

  let migrated = 0;
  let alreadyWebp = 0;
  let external = 0;
  let savedBytes = 0;

  for (const row of rows || []) {
    const currentUrl = row[urlColumn];
    if (!currentUrl) continue;

    const storagePath = extractBucketPath(currentUrl, BUCKET);
    if (!storagePath) {
      external += 1;
      console.log(`[${name}] External/local URL skipped (${row.id}): ${currentUrl}`);
      continue;
    }

    if (/\.webp$/i.test(storagePath)) {
      alreadyWebp += 1;
      continue;
    }

    if (!isConvertibleNonWebp(storagePath)) {
      console.log(`[${name}] Non-raster file skipped (${row.id}): ${storagePath}`);
      continue;
    }

    const newPath = toWebpPath(storagePath);
    if (DRY_RUN) {
      console.log(`[DRY-RUN][${name}] ${row.id}: ${storagePath} -> ${newPath}`);
      migrated += 1;
      continue;
    }

    const { data: blob, error: downloadError } = await supabase.storage
      .from(BUCKET)
      .download(storagePath);

    if (downloadError || !blob) {
      console.error(`[${name}] Failed downloading ${storagePath}:`, downloadError?.message);
      continue;
    }

    const inputBuffer = Buffer.from(await blob.arrayBuffer());
    const outputBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toBuffer();

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(newPath, outputBuffer, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: true,
      });

    if (uploadError) {
      console.error(`[${name}] Failed uploading ${newPath}:`, uploadError.message);
      continue;
    }

    const { data: pubData } = supabase.storage.from(BUCKET).getPublicUrl(newPath);
    if (!pubData?.publicUrl) {
      console.error(`[${name}] Could not get public URL for ${newPath}`);
      continue;
    }

    // Also update matching DB row; original object stays in bucket until you delete it manually
    const { error: updateError } = await supabase
      .from(name)
      .update({ [urlColumn]: pubData.publicUrl })
      .eq('id', row.id);

    if (updateError) {
      console.error(`[${name}] DB update failed for ${row.id}:`, updateError.message);
      continue;
    }

    const saved = inputBuffer.length - outputBuffer.length;
    savedBytes += saved;
    migrated += 1;
    console.log(
      `[${name}] Migrated ${row.id}: ${formatKB(inputBuffer.length)} -> ${formatKB(outputBuffer.length)} (${newPath})`
    );
  }

  return { scanned: (rows || []).length, migrated, alreadyWebp, external, savedBytes };
}

async function main() {
  console.log(`Starting Supabase Storage WebP migration (bucket: ${BUCKET}, dryRun: ${DRY_RUN})\n`);
  let totalMigrated = 0;
  let totalAlready = 0;
  let totalExternal = 0;
  let totalSaved = 0;

  for (const table of TABLES) {
    const res = await migrateTable(table);
    totalMigrated += res.migrated;
    totalAlready += res.alreadyWebp;
    totalExternal += res.external;
    totalSaved += res.savedBytes;
    console.log(
      `[${table.name}] Scanned: ${res.scanned} | Already WebP: ${res.alreadyWebp} | Migrated: ${res.migrated} | External/local: ${res.external}\n`
    );
  }

  console.log('=== STORAGE MIGRATION SUMMARY ===');
  console.log(`Already WebP:   ${totalAlready}`);
  console.log(`Migrated:       ${totalMigrated}`);
  console.log(`External/local: ${totalExternal}`);
  console.log(`Bytes saved:    ${formatKB(totalSaved)}`);
  if (!DRY_RUN && totalMigrated > 0) {
    console.log('Original non-WebP files were kept in storage. Remove them only after confirming the site.');
  }
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
