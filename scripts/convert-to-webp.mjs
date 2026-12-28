import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const SCAN_DIRS = ['public', 'src/assets'];
const BACKUP_DIR = path.join(ROOT_DIR, 'images-original');
const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const SKIP_NAME_PATTERNS = [/favicon/i, /\.svg$/i, /\.gif$/i];

// Hero and full-bleed banner images get higher quality & max width (no 600w thumb)
const HERO_BANNER_PATTERNS = [
  /Gemini_Generated_Image_9b87b71c01651084_4f60b2a7/i,
  /Gemini_Generated_Image_76521713519a3842_3be4a7a7/i,
  /Gemini_Generated_Image_ce06e6962dd75030_08691d9e/i,
  /Gemini_Generated_Image_566e172ec0c6c781_42637e81/i,
  /Gemini_Generated_Image_5f6514a756ac9452_b71d9e79/i,
  /clean_watermark-removed-Gemini_Generated_Image_8ba1755d7777d5b3_3dd66e89/i,
  /hero_boutique_lifestyle/i,
];

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function isHeroOrBanner(relativePath) {
  return HERO_BANNER_PATTERNS.some((pattern) => pattern.test(relativePath));
}

function walkImages(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkImages(fullPath));
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!SOURCE_EXTENSIONS.has(ext)) continue;
    if (SKIP_NAME_PATTERNS.some((pattern) => pattern.test(entry.name))) continue;

    results.push(fullPath);
  }
  return results.sort();
}

async function main() {
  const files = SCAN_DIRS.flatMap((dir) => walkImages(path.join(ROOT_DIR, dir)));

  if (files.length === 0) {
    console.log('No .jpg/.jpeg/.png files found to convert in public/ or src/assets/.');
    return;
  }

  let totalBefore = 0;
  let totalAfterFull = 0;
  let totalAfterThumbs = 0;
  let convertedCount = 0;
  let thumbCount = 0;

  console.log(`Found ${files.length} image(s) to convert to WebP...\n`);

  for (const filePath of files) {
    const relPath = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
    const dirName = path.dirname(filePath);
    const ext = path.extname(filePath);
    const baseName = path.basename(filePath, ext);
    const isHero = isHeroOrBanner(relPath);

    const maxWidth = isHero ? 2000 : 1600;
    const quality = isHero ? 85 : 80;

    const beforeBytes = fs.statSync(filePath).size;
    totalBefore += beforeBytes;

    // Backup original preserving relative path
    const backupPath = path.join(BACKUP_DIR, relPath);
    fs.mkdirSync(path.dirname(backupPath), { recursive: true });
    if (!fs.existsSync(backupPath)) {
      fs.copyFileSync(filePath, backupPath);
    }

    // Write full-size WebP
    const outPath = path.join(dirName, `${baseName}.webp`);
    await sharp(filePath)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(outPath);

    const afterBytes = fs.statSync(outPath).size;
    totalAfterFull += afterBytes;
    convertedCount += 1;

    let thumbInfo = '';
    if (!isHero) {
      const thumbPath = path.join(dirName, `${baseName}-600.webp`);
      await sharp(filePath)
        .rotate()
        .resize({ width: 600, withoutEnlargement: true })
        .webp({ quality: 80, effort: 5 })
        .toFile(thumbPath);
      const thumbBytes = fs.statSync(thumbPath).size;
      totalAfterThumbs += thumbBytes;
      thumbCount += 1;
      thumbInfo = ` | -600: ${formatBytes(thumbBytes)}`;
    }

    // Remove original file after backup + successful conversion
    fs.unlinkSync(filePath);

    const pct = beforeBytes > 0 ? Math.round((1 - afterBytes / beforeBytes) * 100) : 0;
    console.log(
      `[${isHero ? 'HERO' : 'CARD'}] ${relPath}\n  ${formatBytes(beforeBytes)} -> ${formatBytes(afterBytes)} (${pct}% smaller)${thumbInfo}`
    );
  }

  const savedBytes = totalBefore - totalAfterFull;
  const savedPct = totalBefore > 0 ? Math.round((savedBytes / totalBefore) * 100) : 0;

  console.log('\n=== SUMMARY ===');
  console.log(`Images converted:       ${convertedCount}`);
  console.log(`600px thumbnails made:  ${thumbCount}`);
  console.log(`Total before:           ${formatBytes(totalBefore)}`);
  console.log(`Total after (full):     ${formatBytes(totalAfterFull)} (${savedPct}% smaller, saved ${formatBytes(savedBytes)})`);
  console.log(`Total 600px thumbs:     ${formatBytes(totalAfterThumbs)}`);
  console.log(`Originals backed up to: images-original/`);
}

main().catch((err) => {
  console.error('Image conversion failed:', err);
  process.exit(1);
});
