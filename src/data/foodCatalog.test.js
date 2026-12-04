import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOOD_CATEGORIES, SAMPLE_PRODUCTS } from '../data/foodCatalog';

describe('Food Catalog Integrity & Asset Verification', () => {
  it('has all 7 required food categories', () => {
    const names = FOOD_CATEGORIES.map((c) => c.name);
    expect(names).toEqual([
      'Burgers',
      'Pizza',
      'Indian Food',
      'Chinese Food',
      'Snacks',
      'Desserts',
      'Beverages',
    ]);
  });

  it('has unique product IDs, unique slugs, positive ₹ prices, and valid image assets on disk', () => {
    const ids = new Set();
    const slugs = new Set();

    SAMPLE_PRODUCTS.forEach((product) => {
      expect(ids.has(product.id)).toBe(false);
      expect(slugs.has(product.slug)).toBe(false);
      ids.add(product.id);
      slugs.add(product.slug);

      expect(product.price).toBeGreaterThan(0);
      expect(product.prepTimeMins).toBeGreaterThan(0);
      expect(product.images.length).toBeGreaterThanOrEqual(1);

      product.images.forEach((imgPath) => {
        const diskPath = path.join(process.cwd(), 'public', imgPath.replace(/^\//, ''));
        expect(fs.existsSync(diskPath)).toBe(true);
      });
    });
  });
});

