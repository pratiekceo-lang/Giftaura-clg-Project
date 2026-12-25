import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeResizedDimensions,
  extractStoragePathFromPublicUrl,
  normalizeCategoryId,
  formatCategoryLabel,
} from './imageUpload';

test('computeResizedDimensions keeps images smaller than 1200px unscaled', () => {
  assert.deepEqual(computeResizedDimensions(800, 600, 1200), { width: 800, height: 600 });
  assert.deepEqual(computeResizedDimensions(1200, 1200, 1200), { width: 1200, height: 1200 });
});

test('computeResizedDimensions caps landscape and portrait images at 1200px preserving aspect ratio', () => {
  assert.deepEqual(computeResizedDimensions(2400, 1200, 1200), { width: 1200, height: 600 });
  assert.deepEqual(computeResizedDimensions(1500, 3000, 1200), { width: 600, height: 1200 });
});

test('extractStoragePathFromPublicUrl extracts path from Supabase product-images bucket URLs', () => {
  const url =
    'https://lbajdxchigeihwelrmii.supabase.co/storage/v1/object/public/product-images/products/1700000-abc.webp';
  assert.equal(extractStoragePathFromPublicUrl(url), 'products/1700000-abc.webp');
  assert.equal(extractStoragePathFromPublicUrl('https://example.com/other.jpg'), null);
  assert.equal(extractStoragePathFromPublicUrl('/src/assets/images/cake.jpg'), null);
});

test('normalizeCategoryId and formatCategoryLabel handle slugs and friendly labels', () => {
  assert.equal(normalizeCategoryId('Cakes'), 'cakes');
  assert.equal(normalizeCategoryId('teddy-bears'), 'teddy-bears');
  assert.equal(normalizeCategoryId('Live Plants'), 'live-plants');
  assert.equal(formatCategoryLabel('teddy-bears'), 'Teddy Bears');
  assert.equal(formatCategoryLabel('personalized-gifts'), 'Personalized Gifts');
});
