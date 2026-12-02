// Turns db/catalog.ts into rows for db/seed.ts.
//
// Everything is deterministic except dates, which are relative to the time of
// seeding so the store always looks fresh ("added 3 days ago").

import { randomUUID } from 'node:crypto';
import {
  BRAND,
  catalog,
  REVIEWERS,
  type CatalogEntry,
  type OptionValue,
  type ReviewerKey,
  type StockRule,
  type VariantAxes,
} from './catalog';

const DAY = 24 * 60 * 60 * 1000;

// Order the option columns appear in a variant name, e.g. "Medium / 1 kg / Espresso"
const AXIS_ORDER = ['roast', 'weight', 'grind', 'finish', 'size'] as const;
type Axis = (typeof AXIS_ORDER)[number];

export const productImagePaths = (slug: string, count: number) =>
  Array.from(
    { length: count },
    (_, index) => `/images/products/${slug}/${index + 1}.webp`
  );

export const bannerImagePath = (slug: string) =>
  `/images/banners/${slug}.webp`;

// Small deterministic hash, used to give every SKU a stable stock level
function hash(text: string) {
  let value = 2166136261;

  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }

  return value >>> 0;
}

function optionLabel(option: OptionValue) {
  return typeof option === 'string' ? option : option.value;
}

function optionPrice(option: OptionValue) {
  return typeof option === 'string' ? undefined : option.price;
}

// Sale prices are rounded to the nearest 5 cents, like a shop would
function salePrice(value: number) {
  return Math.round(value * 20) / 20;
}

function skuPart(value: string) {
  return value
    .normalize('NFKD')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

function skuPrefix(slug: string) {
  return slug
    .split('-')
    .slice(0, 3)
    .map((word) => word.slice(0, 3).toUpperCase())
    .join('');
}

function stockFor(
  sku: string,
  values: string[],
  rule: StockRule = { kind: 'normal' }
) {
  switch (rule.kind) {
    case 'sold-out':
      return 0;
    case 'low':
      return (hash(sku) % 4) + 1;
    case 'partial':
      if (values.some((value) => rule.soldOut.includes(value))) return 0;
      return (hash(sku) % 36) + 6;
    default:
      return (hash(sku) % 36) + 6;
  }
}

// Every combination of the product's option values
function combinations(axes: VariantAxes) {
  let combos: Partial<Record<Axis, OptionValue>>[] = [{}];

  for (const axis of AXIS_ORDER) {
    const values = axes[axis];
    if (!values || values.length === 0) continue;

    combos = combos.flatMap((combo) =>
      values.map((value) => ({ ...combo, [axis]: value }))
    );
  }

  return combos;
}

function buildVariants(entry: CatalogEntry, productId: string) {
  return combinations(entry.axes).map((combo, position) => {
    const options = AXIS_ORDER.filter((axis) => combo[axis] !== undefined);
    const labels = options.map((axis) => optionLabel(combo[axis]!));

    const fullPrice =
      options.map((axis) => optionPrice(combo[axis]!)).find((p) => p) ??
      entry.price;

    if (fullPrice === undefined) {
      throw new Error(`${entry.slug}: no price for ${labels.join(' / ')}`);
    }

    const sku = ['KC', skuPrefix(entry.slug), ...labels.map(skuPart)].join('-');

    return {
      id: randomUUID(),
      productId,
      sku,
      name: labels.join(' / '),
      roast: combo.roast ? optionLabel(combo.roast) : null,
      weight: combo.weight ? optionLabel(combo.weight) : null,
      grind: combo.grind ? optionLabel(combo.grind) : null,
      finish: combo.finish ? optionLabel(combo.finish) : null,
      size: combo.size ? optionLabel(combo.size) : null,
      price: entry.sale ? salePrice(fullPrice * (1 - entry.sale)) : fullPrice,
      compareAtPrice: entry.sale ? fullPrice : null,
      stock: stockFor(sku, labels, entry.stock),
      position,
    };
  });
}

export function imageCount(entry: CatalogEntry) {
  return entry.art.shots.length;
}

export function buildSampleData(now = new Date()) {
  const users = [
    {
      id: randomUUID(),
      name: 'Alex Admin',
      email: 'admin@example.com',
      password: '123456',
      role: 'admin',
    },
    {
      id: randomUUID(),
      name: 'Jane Doe',
      email: 'user@example.com',
      password: '123456',
      role: 'user',
    },
  ];

  const reviewerIds = {} as Record<ReviewerKey, string>;
  const reviewers = (Object.keys(REVIEWERS) as ReviewerKey[]).map((key) => {
    reviewerIds[key] = randomUUID();

    return {
      id: reviewerIds[key],
      name: REVIEWERS[key].name,
      email: REVIEWERS[key].email,
      password: null,
      role: 'user',
    };
  });

  const products = [];
  const variants = [];
  const reviews = [];

  for (const entry of catalog) {
    const productId = randomUUID();
    const productVariants = buildVariants(entry, productId);
    const cheapest = productVariants.reduce((min, variant) =>
      variant.price < min.price ? variant : min
    );

    const ratingTotal = entry.reviews.reduce((sum, r) => sum + r.rating, 0);
    const rating = entry.reviews.length
      ? Math.round((ratingTotal / entry.reviews.length) * 100) / 100
      : 0;

    products.push({
      id: productId,
      name: entry.name,
      slug: entry.slug,
      category: entry.category,
      brand: BRAND,
      description: entry.description,
      images: productImagePaths(entry.slug, imageCount(entry)),
      price: cheapest.price,
      compareAtPrice: cheapest.compareAtPrice,
      stock: productVariants.reduce((sum, variant) => sum + variant.stock, 0),
      rating,
      numReviews: entry.reviews.length,
      isFeatured: entry.isFeatured ?? false,
      banner: entry.banner ? bannerImagePath(entry.slug) : null,
      origin: entry.origin ?? null,
      process: entry.process ?? null,
      tastingNotes: entry.tastingNotes ?? [],
      createdAt: new Date(now.getTime() - entry.addedDaysAgo * DAY),
    });

    variants.push(...productVariants);

    for (const review of entry.reviews) {
      reviews.push({
        id: randomUUID(),
        productId,
        userId: reviewerIds[review.by],
        rating: review.rating,
        title: review.title,
        description: review.body,
        isVerifiedPurchase: review.verified ?? true,
        createdAt: new Date(now.getTime() - review.daysAgo * DAY),
      });
    }
  }

  return {
    users: [...users, ...reviewers],
    products,
    variants,
    reviews,
  };
}
