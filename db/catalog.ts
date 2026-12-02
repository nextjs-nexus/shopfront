// Source of truth for the demo store's catalog.
//
// Kiln & Crema is an invented small-batch roaster that also sells its own
// brewing gear. Everything here (brand, products, people, reviews) is fictional.
//
// This file is read by:
// - db/sample-data.ts, which turns it into database rows for db/seed.ts
// - scripts/generate-product-images.ts, which draws the product photos from
//   the `art` field of each entry

export const BRAND = 'Kiln & Crema';

export const CATEGORIES = [
  'Single Origin Coffee',
  'Blends & Espresso',
  'Brewers',
  'Grinders',
  'Kettles & Scales',
  'Accessories',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const ROASTS = ['Light', 'Medium', 'Dark'] as const;
export type Roast = (typeof ROASTS)[number];

export const GRINDS = {
  wholeBean: 'Whole bean',
  espresso: 'Espresso',
  pourOver: 'Pour-over',
  frenchPress: 'French press',
  coarse: 'Coarse (cold brew)',
} as const;

const ALL_GRINDS = [
  GRINDS.wholeBean,
  GRINDS.espresso,
  GRINDS.pourOver,
  GRINDS.frenchPress,
];

// An option value. The one axis of a product that changes the price (weight
// for coffee, usually size for gear) gives each value its own price.
export type OptionValue = string | { value: string; price: number };

export type VariantAxes = {
  roast?: OptionValue[];
  weight?: OptionValue[];
  grind?: OptionValue[];
  finish?: OptionValue[];
  size?: OptionValue[];
};

export type StockRule =
  // Every variant has stock (the default)
  | { kind: 'normal' }
  // Only a handful left of each variant
  | { kind: 'low' }
  // Every variant is out of stock
  | { kind: 'sold-out' }
  // Variants with any of these option values are out of stock
  | { kind: 'partial'; soldOut: string[] };

export type ReviewerKey = keyof typeof REVIEWERS;

export type SeedReview = {
  by: ReviewerKey;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  daysAgo: number;
  verified?: boolean;
};

export type CoffeeArt = {
  type: 'bag';
  bag: string;
  accent: string;
  title: string;
  subtitle: string;
  shots: ('front' | 'back' | 'beans' | 'cup')[];
};

export type GearDrawing =
  | 'dripper'
  | 'hourglass'
  | 'press'
  | 'coldbrew'
  | 'moka'
  | 'hand-grinder'
  | 'electric-grinder'
  | 'travel-grinder'
  | 'burrs'
  | 'electric-kettle'
  | 'stovetop-kettle'
  | 'scale'
  | 'pocket-scale'
  | 'filters'
  | 'mug'
  | 'tamper'
  | 'canister'
  | 'knock-box';

export type GearArt = {
  type: 'gear';
  drawing: GearDrawing;
  color: string;
  accent: string;
  backdrop: string;
  shots: ('hero' | 'alt' | 'detail' | 'scene')[];
};

export type BannerArt = {
  headline: string;
  tagline: string;
  background: string;
  ink: string;
};

export type CatalogEntry = {
  name: string;
  slug: string;
  category: Category;
  description: string;
  origin?: string;
  process?: string;
  tastingNotes?: string[];
  // Base price, for products whose options don't change the price
  price?: number;
  axes: VariantAxes;
  // Fraction taken off every variant, e.g. 0.2 for 20% off
  sale?: number;
  stock?: StockRule;
  isFeatured?: boolean;
  banner?: BannerArt;
  // How long ago the product was added; drives "Newest Arrivals"
  addedDaysAgo: number;
  art: CoffeeArt | GearArt;
  reviews: SeedReview[];
};

// Customers who left the seeded reviews. They have no password, so nobody
// can sign in as them.
export const REVIEWERS = {
  maya: { name: 'Maya Ortiz', email: 'maya.ortiz@example.com' },
  daniel: { name: 'Daniel Okafor', email: 'daniel.okafor@example.com' },
  sofia: { name: 'Sofia Lindqvist', email: 'sofia.lindqvist@example.com' },
  tomas: { name: 'Tomás Herrera', email: 'tomas.herrera@example.com' },
  priya: { name: 'Priya Nair', email: 'priya.nair@example.com' },
  liam: { name: "Liam O'Connell", email: 'liam.oconnell@example.com' },
  hana: { name: 'Hana Sato', email: 'hana.sato@example.com' },
  marcus: { name: 'Marcus Bell', email: 'marcus.bell@example.com' },
  elena: { name: 'Elena Petrova', email: 'elena.petrova@example.com' },
  jonah: { name: 'Jonah Weiss', email: 'jonah.weiss@example.com' },
  amara: { name: 'Amara Mensah', email: 'amara.mensah@example.com' },
  lukas: { name: 'Lukas Brandt', email: 'lukas.brandt@example.com' },
  chloe: { name: 'Chloé Martin', email: 'chloe.martin@example.com' },
  sam: { name: 'Sam Rivera', email: 'sam.rivera@example.com' },
} as const;

// Shared colours for gear finishes, so the same finish looks the same
// on every product
export const FINISH_COLORS: Record<string, string> = {
  Cream: '#EFE6D6',
  Charcoal: '#3A3A3C',
  Terracotta: '#C2643A',
  'Brushed steel': '#B9BCC0',
  'Matte black': '#2A2A2C',
  Graphite: '#4A4D52',
  Sand: '#D8C3A0',
  White: '#F4F4F2',
  Stainless: '#C7CACE',
  Oatmeal: '#E6DCC8',
  Sage: '#9BAA8C',
  Espresso: '#4B3226',
  Natural: '#D9C29C',
};

export const catalog: CatalogEntry[] = [
  // ---------------------------------------------------------------------
  // Single Origin Coffee
  // ---------------------------------------------------------------------
  {
    name: 'Ethiopia Kochere',
    slug: 'ethiopia-kochere',
    category: 'Single Origin Coffee',
    description:
      'A textbook washed Yirgacheffe from smallholders around Kochere. Delicate and tea-like, with a floral aroma that fills the room while it brews. We roast it light to keep the citrus bright, so it shines as a pour-over.',
    origin: 'Kochere, Yirgacheffe, Ethiopia',
    process: 'Washed',
    tastingNotes: ['Jasmine', 'Bergamot', 'Lemon curd'],
    axes: {
      roast: ['Light'],
      weight: [
        { value: '250 g', price: 18.5 },
        { value: '1 kg', price: 59 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 120,
    art: {
      type: 'bag',
      bag: '#2F4A3A',
      accent: '#E8B04B',
      title: 'Kochere',
      subtitle: 'Ethiopia',
      shots: ['front', 'back', 'beans', 'cup'],
    },
    reviews: [
      {
        by: 'sofia',
        rating: 5,
        title: 'Smells like a flower shop',
        body: 'Opened the bag and the whole kitchen smelled of jasmine. As a V60 at 1:16 it is clean, sweet and very lemony. My new daily coffee.',
        daysAgo: 64,
      },
      {
        by: 'jonah',
        rating: 5,
        title: 'Best Ethiopian I have had this year',
        body: 'Bright without being sour. The bergamot note is real, it tastes like Earl Grey once it cools a little.',
        daysAgo: 41,
      },
      {
        by: 'marcus',
        rating: 4,
        title: 'Great as filter, tricky as espresso',
        body: 'Lovely in the pour-over. I tried it as espresso too and it was a bit sharp for me, but that is not what it is roasted for.',
        daysAgo: 29,
      },
      {
        by: 'hana',
        rating: 5,
        title: 'Delicate and sweet',
        body: 'Ordered the pour-over grind and it was spot on for my dripper. Tea-like body, long sweet finish.',
        daysAgo: 12,
      },
      {
        by: 'liam',
        rating: 4,
        title: 'Lovely, a bit light for my taste',
        body: 'Really clean cup. I usually drink darker roasts so it took a few days to get used to, now I get the hype.',
        daysAgo: 5,
        verified: false,
      },
    ],
  },
  {
    name: 'Kenya Nyeri AA',
    slug: 'kenya-nyeri-aa',
    category: 'Single Origin Coffee',
    description:
      'Top-grade AA beans from the slopes of Mount Kenya. Juicy and bold, with the blackcurrant acidity Kenyan coffees are loved for. The 1 kg bag has sold out for this harvest; the 250 g bag is still roasting every week.',
    origin: 'Nyeri, Central Kenya',
    process: 'Washed',
    tastingNotes: ['Blackcurrant', 'Grapefruit', 'Raw sugar'],
    axes: {
      roast: ['Light'],
      weight: [
        { value: '250 g', price: 19.75 },
        { value: '1 kg', price: 64 },
      ],
      grind: ALL_GRINDS,
    },
    stock: { kind: 'partial', soldOut: ['1 kg'] },
    addedDaysAgo: 96,
    art: {
      type: 'bag',
      bag: '#7A2E3A',
      accent: '#F0C2A8',
      title: 'Nyeri AA',
      subtitle: 'Kenya',
      shots: ['front', 'back', 'beans'],
    },
    reviews: [
      {
        by: 'daniel',
        rating: 5,
        title: 'Like drinking blackcurrant juice',
        body: 'Big, juicy, sweet. One of those coffees that makes people who say they hate coffee ask for a second cup.',
        daysAgo: 70,
      },
      {
        by: 'elena',
        rating: 4,
        title: 'Bold acidity',
        body: 'Wonderful in the AeroPress. In a French press it was a bit much for breakfast, so I keep it for weekends.',
        daysAgo: 38,
      },
      {
        by: 'amara',
        rating: 5,
        title: 'Shame the kilo is gone',
        body: 'Buying the 250 g bags two at a time now. Super consistent from bag to bag.',
        daysAgo: 9,
      },
    ],
  },
  {
    name: 'Colombia Huila Pink Bourbon',
    slug: 'colombia-huila-pink-bourbon',
    category: 'Single Origin Coffee',
    description:
      'Pink Bourbon is a rare variety grown by a handful of farms in southern Huila. It is fragile and low-yielding, but the cup is worth it: winey red fruit, a floral lift and panela sweetness. Our newest single origin.',
    origin: 'San Agustín, Huila, Colombia',
    process: 'Washed',
    tastingNotes: ['Red grape', 'Hibiscus', 'Panela'],
    axes: {
      roast: ['Light'],
      weight: [
        { value: '250 g', price: 21 },
        { value: '1 kg', price: 69 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 3,
    art: {
      type: 'bag',
      bag: '#C8667A',
      accent: '#3A2330',
      title: 'Pink Bourbon',
      subtitle: 'Colombia',
      shots: ['front', 'back', 'beans', 'cup'],
    },
    reviews: [],
  },
  {
    name: 'Guatemala Huehuetenango',
    slug: 'guatemala-huehuetenango',
    category: 'Single Origin Coffee',
    description:
      'High-grown coffee from the dry highlands near the Mexican border. Round and comforting, with milk chocolate and toffee up front and a crisp red-apple finish. Easy to brew any way you like and forgiving if your grind is a little off.',
    origin: 'Huehuetenango, Guatemala',
    process: 'Washed',
    tastingNotes: ['Milk chocolate', 'Toffee', 'Red apple'],
    axes: {
      roast: ['Medium'],
      weight: [
        { value: '250 g', price: 16.5 },
        { value: '1 kg', price: 52 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 150,
    art: {
      type: 'bag',
      bag: '#3B3F6B',
      accent: '#E0A458',
      title: 'Huehuetenango',
      subtitle: 'Guatemala',
      shots: ['front', 'back', 'cup'],
    },
    reviews: [
      {
        by: 'tomas',
        rating: 5,
        title: 'My everyday bag',
        body: 'Chocolatey, sweet, never boring. Works in my moka pot and as a filter for the office.',
        daysAgo: 88,
      },
      {
        by: 'priya',
        rating: 4,
        title: 'Very easy to like',
        body: 'Exactly what the notes say: milk chocolate and toffee. Not the most exciting coffee in the shop, but I finish every bag.',
        daysAgo: 52,
      },
      {
        by: 'lukas',
        rating: 4,
        title: 'Good value kilo',
        body: 'The 1 kg bag is great value. Still fresh after three weeks in a canister.',
        daysAgo: 21,
      },
      {
        by: 'chloe',
        rating: 5,
        title: 'Perfect with milk',
        body: 'I drink flat whites and this cuts through milk beautifully. Toffee for days.',
        daysAgo: 14,
      },
    ],
  },
  {
    name: 'Costa Rica Tarrazú Honey',
    slug: 'costa-rica-tarrazu-honey',
    category: 'Single Origin Coffee',
    description:
      'Yellow-honey processed: the beans dry with some of the sticky fruit still on them, which gives a syrupy body and stone-fruit sweetness. A crowd-pleaser that bridges fruity and chocolatey coffees. 15% off while this lot lasts.',
    origin: 'Tarrazú, Costa Rica',
    process: 'Yellow honey',
    tastingNotes: ['Apricot', 'Honey', 'Cocoa nib'],
    axes: {
      roast: ['Medium'],
      weight: [
        { value: '250 g', price: 17.5 },
        { value: '1 kg', price: 56 },
      ],
      grind: ALL_GRINDS,
    },
    sale: 0.15,
    addedDaysAgo: 75,
    art: {
      type: 'bag',
      bag: '#D49A2A',
      accent: '#3B2A1A',
      title: 'Tarrazú',
      subtitle: 'Costa Rica',
      shots: ['front', 'back', 'beans'],
    },
    reviews: [
      {
        by: 'maya',
        rating: 5,
        title: 'Syrupy and sweet',
        body: 'The body on this is amazing, almost like honey. Apricot is very clear in a Chemex-style brew.',
        daysAgo: 47,
      },
      {
        by: 'jonah',
        rating: 4,
        title: 'Nice middle ground',
        body: 'Fruity enough for me, chocolatey enough for my partner. Grabbed two more bags with the discount.',
        daysAgo: 18,
      },
    ],
  },
  {
    name: 'Rwanda Nyamasheke Natural',
    slug: 'rwanda-nyamasheke-natural',
    category: 'Single Origin Coffee',
    description:
      'A natural-process lot from the shores of Lake Kivu, dried in the whole cherry for intense strawberry sweetness. This harvest has sold out. The next lot is due in spring.',
    origin: 'Nyamasheke, Western Province, Rwanda',
    process: 'Natural',
    tastingNotes: ['Strawberry', 'Rooibos', 'Dark cherry'],
    axes: {
      roast: ['Light'],
      weight: [
        { value: '250 g', price: 18 },
        { value: '1 kg', price: 58 },
      ],
      grind: ALL_GRINDS,
    },
    stock: { kind: 'sold-out' },
    addedDaysAgo: 210,
    art: {
      type: 'bag',
      bag: '#9E3B2E',
      accent: '#F2D0A9',
      title: 'Nyamasheke',
      subtitle: 'Rwanda',
      shots: ['front', 'beans'],
    },
    reviews: [
      {
        by: 'hana',
        rating: 5,
        title: 'Strawberry jam in a cup',
        body: 'Wild coffee. Please bring it back next year.',
        daysAgo: 120,
      },
      {
        by: 'marcus',
        rating: 3,
        title: 'Too funky for me',
        body: 'Very fruity and a bit boozy. Well roasted, but naturals are just not my thing.',
        daysAgo: 101,
      },
      {
        by: 'sam',
        rating: 4,
        title: 'Fun change of pace',
        body: 'Great as iced pour-over in late summer. Sad it sold out so fast.',
        daysAgo: 90,
      },
    ],
  },
  {
    name: 'Panama Boquete Geisha',
    slug: 'panama-boquete-geisha',
    category: 'Single Origin Coffee',
    description:
      'Our rarest coffee: a washed Geisha from a family estate in Boquete. Intensely floral and silky, with white peach and Earl Grey. We get a few kilos a year and sell it in small bags, as whole bean or pour-over grind only. Only a few bags left.',
    origin: 'Boquete, Chiriquí, Panama',
    process: 'Washed',
    tastingNotes: ['Jasmine', 'White peach', 'Earl Grey'],
    axes: {
      roast: ['Light'],
      weight: [
        { value: '100 g', price: 24 },
        { value: '250 g', price: 54 },
      ],
      grind: [GRINDS.wholeBean, GRINDS.pourOver],
    },
    stock: { kind: 'low' },
    addedDaysAgo: 22,
    art: {
      type: 'bag',
      bag: '#1F2A30',
      accent: '#C9A86A',
      title: 'Geisha',
      subtitle: 'Panama',
      shots: ['front', 'back', 'beans', 'cup'],
    },
    reviews: [
      {
        by: 'sofia',
        rating: 5,
        title: 'Worth every cent',
        body: 'Saved this for a Sunday morning and it was an event. Jasmine, peach, silky texture. Unreal.',
        daysAgo: 15,
      },
      {
        by: 'daniel',
        rating: 5,
        title: 'A gift that impressed',
        body: 'Bought the 100 g bag for my dad, who is a coffee snob. He called me to talk about it. Mission accomplished.',
        daysAgo: 11,
      },
      {
        by: 'lukas',
        rating: 4,
        title: 'Beautiful but pricey',
        body: 'Absolutely lovely coffee. Hard to justify as a daily, but a great treat.',
        daysAgo: 6,
      },
    ],
  },
  {
    name: 'Brazil Mogiana Natural',
    slug: 'brazil-mogiana-natural',
    category: 'Single Origin Coffee',
    description:
      'Nutty, low-acid and full-bodied, from the rolling hills of Alta Mogiana. Our go-to recommendation for espresso beginners and anyone who likes their coffee smooth, with milk or without.',
    origin: 'Alta Mogiana, São Paulo, Brazil',
    process: 'Natural',
    tastingNotes: ['Hazelnut', 'Cocoa', 'Brown butter'],
    axes: {
      roast: ['Medium'],
      weight: [
        { value: '250 g', price: 14.5 },
        { value: '1 kg', price: 45 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 180,
    art: {
      type: 'bag',
      bag: '#556B3A',
      accent: '#F3D9A4',
      title: 'Mogiana',
      subtitle: 'Brazil',
      shots: ['front', 'beans', 'cup'],
    },
    reviews: [
      {
        by: 'liam',
        rating: 5,
        title: 'Smooth as anything',
        body: 'Exactly what I want in the morning. Nutty, chocolatey, zero sourness.',
        daysAgo: 130,
      },
      {
        by: 'amara',
        rating: 4,
        title: 'Reliable espresso',
        body: 'Dialled in within two shots on my home machine. Not complex, but very pleasant.',
        daysAgo: 77,
      },
      {
        by: 'tomas',
        rating: 4,
        title: 'Great value',
        body: 'Good beans at a good price. My cold brew has never tasted better.',
        daysAgo: 33,
        verified: false,
      },
      {
        by: 'elena',
        rating: 3,
        title: 'A bit flat for filter',
        body: 'Fine, but in my pour-over it tasted a little one-note. Much better as espresso.',
        daysAgo: 8,
      },
    ],
  },

  // ---------------------------------------------------------------------
  // Blends & Espresso
  // ---------------------------------------------------------------------
  {
    name: 'Hearth Espresso Blend',
    slug: 'hearth-espresso-blend',
    category: 'Blends & Espresso',
    description:
      'Our house espresso and best-seller: Brazilian and Guatemalan coffees with a splash of Ethiopian for lift. Choose the medium roast for a sweeter, fruitier shot, or the dark roast for a classic, chocolatey espresso that loves milk.',
    process: 'Natural & washed',
    tastingNotes: ['Dark chocolate', 'Molasses', 'Cherry'],
    axes: {
      roast: ['Medium', 'Dark'],
      weight: [
        { value: '250 g', price: 15.5 },
        { value: '1 kg', price: 48 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 240,
    art: {
      type: 'bag',
      bag: '#2B1D14',
      accent: '#C2643A',
      title: 'Hearth',
      subtitle: 'Espresso Blend',
      shots: ['front', 'back', 'beans', 'cup'],
    },
    reviews: [
      {
        by: 'marcus',
        rating: 5,
        title: 'The one I keep coming back to',
        body: 'Dark roast in a flat white is perfect. Rich and chocolatey, never burnt.',
        daysAgo: 150,
      },
      {
        by: 'chloe',
        rating: 5,
        title: 'Medium roast is a hidden gem',
        body: 'Tried the medium on a whim: cherry and cocoa, super sweet as a straight shot. Love having the choice.',
        daysAgo: 98,
      },
      {
        by: 'priya',
        rating: 4,
        title: 'Solid house espresso',
        body: 'Consistent and easy to dial in. I would like a 500 g option too.',
        daysAgo: 60,
      },
      {
        by: 'sam',
        rating: 5,
        title: 'Café quality at home',
        body: 'My lattes finally taste like the ones from my favourite café.',
        daysAgo: 37,
      },
      {
        by: 'daniel',
        rating: 4,
        title: 'Great in a moka pot',
        body: 'Got the espresso grind for my stovetop pot. Strong, sweet, no bitterness.',
        daysAgo: 19,
      },
      {
        by: 'hana',
        rating: 5,
        title: 'Subscription-worthy',
        body: 'On my third kilo. The dark roast with oat milk is the best combination.',
        daysAgo: 4,
      },
    ],
  },
  {
    name: 'Daybreak Breakfast Blend',
    slug: 'daybreak-breakfast-blend',
    category: 'Blends & Espresso',
    description:
      'A cheerful morning blend of Colombian and Ethiopian coffees, made for filter brewing. The light roast is bright and fruity; the medium roast is rounder, with more caramel. Both are great in a big mug.',
    process: 'Washed',
    tastingNotes: ['Stone fruit', 'Caramel', 'Orange'],
    axes: {
      roast: ['Light', 'Medium'],
      weight: [
        { value: '250 g', price: 14 },
        { value: '1 kg', price: 43 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 160,
    art: {
      type: 'bag',
      bag: '#E5B25D',
      accent: '#5B3A1E',
      title: 'Daybreak',
      subtitle: 'Breakfast Blend',
      shots: ['front', 'back', 'cup'],
    },
    reviews: [
      {
        by: 'elena',
        rating: 4,
        title: 'Cheerful indeed',
        body: 'Exactly what I want from a batch brewer at 7am. The medium roast is my pick.',
        daysAgo: 80,
      },
      {
        by: 'jonah',
        rating: 5,
        title: 'Better than it needs to be',
        body: 'For a breakfast blend this is surprisingly complex. Orange zest on the light roast.',
        daysAgo: 44,
      },
      {
        by: 'maya',
        rating: 4,
        title: 'Office favourite',
        body: 'Bought the kilo for the office machine and everyone asked what changed.',
        daysAgo: 16,
      },
    ],
  },
  {
    name: 'Night Shift Dark Roast',
    slug: 'night-shift-dark-roast',
    category: 'Blends & Espresso',
    description:
      'Our darkest roast, for people who like their coffee bold. Smoky, bittersweet and heavy, with a treacle finish that stands up to plenty of milk and sugar. Roasted just past second crack, never to the point of burnt.',
    process: 'Natural & washed',
    tastingNotes: ['Bittersweet cocoa', 'Smoke', 'Treacle'],
    axes: {
      roast: ['Dark'],
      weight: [
        { value: '250 g', price: 14 },
        { value: '1 kg', price: 43 },
      ],
      grind: ALL_GRINDS,
    },
    addedDaysAgo: 200,
    art: {
      type: 'bag',
      bag: '#141B2D',
      accent: '#8FA3C8',
      title: 'Night Shift',
      subtitle: 'Dark Roast',
      shots: ['front', 'back', 'beans'],
    },
    reviews: [
      {
        by: 'liam',
        rating: 5,
        title: 'Finally a proper dark roast',
        body: 'Most specialty roasters are scared of dark roasts. This one is bold and smoky without tasting like charcoal.',
        daysAgo: 110,
      },
      {
        by: 'sofia',
        rating: 2,
        title: 'Not for me',
        body: 'Way too smoky for my taste. Well made for what it is, but I should have read the description more carefully.',
        daysAgo: 72,
      },
      {
        by: 'tomas',
        rating: 4,
        title: 'Great with milk',
        body: 'Black it is intense. With milk and sugar it is like a chocolate bar.',
        daysAgo: 40,
      },
      {
        by: 'amara',
        rating: 3,
        title: 'Decent French press coffee',
        body: 'Strong and heavy, which is what I wanted, but a little bitter at the end.',
        daysAgo: 23,
      },
    ],
  },
  {
    name: 'Swiss Water Decaf',
    slug: 'swiss-water-decaf',
    category: 'Blends & Espresso',
    description:
      'Decaf that tastes like coffee. Colombian beans decaffeinated with only water, no chemical solvents, then roasted gently to keep the sweetness. 99.9% caffeine-free and now 20% off.',
    origin: 'Cauca, Colombia',
    process: 'Swiss Water decaffeinated',
    tastingNotes: ['Brown sugar', 'Walnut', 'Plum'],
    axes: {
      roast: ['Medium'],
      weight: [
        { value: '250 g', price: 15 },
        { value: '1 kg', price: 47 },
      ],
      grind: ALL_GRINDS,
    },
    sale: 0.2,
    addedDaysAgo: 140,
    art: {
      type: 'bag',
      bag: '#6E8B87',
      accent: '#F4EBDD',
      title: 'Decaf',
      subtitle: 'Swiss Water',
      shots: ['front', 'back', 'cup'],
    },
    reviews: [
      {
        by: 'priya',
        rating: 5,
        title: 'Could not tell it was decaf',
        body: 'Pregnant and missing good coffee. This saved my mornings. Sweet, nutty, no weird aftertaste.',
        daysAgo: 66,
      },
      {
        by: 'chloe',
        rating: 4,
        title: 'Lovely evening coffee',
        body: 'Brown sugar and plum, really pleasant after dinner. Slightly thinner body than regular beans.',
        daysAgo: 30,
      },
    ],
  },
  {
    name: 'Cold Brew Blend',
    slug: 'cold-brew-blend',
    category: 'Blends & Espresso',
    description:
      'A summer blend built for slow, cold extraction: chocolatey and low in acidity, with a cola-like sparkle and a twist of orange. Available whole or pre-ground coarse for cold brew. Out of stock until it comes back next summer.',
    process: 'Natural & washed',
    tastingNotes: ['Cocoa', 'Cola', 'Orange peel'],
    axes: {
      roast: ['Medium'],
      weight: [
        { value: '250 g', price: 13.5 },
        { value: '1 kg', price: 41 },
      ],
      grind: [GRINDS.wholeBean, GRINDS.coarse],
    },
    stock: { kind: 'sold-out' },
    addedDaysAgo: 190,
    art: {
      type: 'bag',
      bag: '#3E6E8E',
      accent: '#F7E3C4',
      title: 'Cold Brew',
      subtitle: 'Summer Blend',
      shots: ['front', 'back'],
    },
    reviews: [
      {
        by: 'sam',
        rating: 5,
        title: 'Summer in a jar',
        body: 'Made a litre every weekend all summer. So smooth with a splash of tonic.',
        daysAgo: 95,
      },
      {
        by: 'maya',
        rating: 4,
        title: 'Smooth and easy',
        body: 'The coarse grind was perfect for my jar. Will be back when it returns.',
        daysAgo: 85,
      },
    ],
  },
  {
    name: 'Winter Solstice Seasonal Blend',
    slug: 'winter-solstice-seasonal-blend',
    category: 'Blends & Espresso',
    description:
      'Our limited holiday roast: Kenyan and Ethiopian naturals over a Guatemalan base, for cranberry and spiced plum with a dark chocolate finish. Roasted only until the end of December, and 10% off for the season.',
    process: 'Natural & washed',
    tastingNotes: ['Cranberry', 'Spiced plum', 'Dark chocolate'],
    axes: {
      roast: ['Medium'],
      weight: [
        { value: '250 g', price: 16 },
        { value: '1 kg', price: 50 },
      ],
      grind: ALL_GRINDS,
    },
    sale: 0.1,
    isFeatured: true,
    banner: {
      headline: 'The Winter Solstice roast is here',
      tagline: 'Cranberry, spiced plum & dark chocolate. Limited run, 10% off.',
      background: '#5E1F2B',
      ink: '#F4EBDD',
    },
    addedDaysAgo: 1,
    art: {
      type: 'bag',
      bag: '#5E1F2B',
      accent: '#E9D3A1',
      title: 'Solstice',
      subtitle: 'Winter Blend',
      shots: ['front', 'back', 'beans', 'cup'],
    },
    reviews: [
      {
        by: 'elena',
        rating: 5,
        title: 'Tastes like the holidays',
        body: 'Cranberry and chocolate is such a good combination. Bought three bags as gifts.',
        daysAgo: 1,
      },
    ],
  },

  // ---------------------------------------------------------------------
  // Brewers
  // ---------------------------------------------------------------------
  {
    name: 'Arc Ceramic Pour-Over Dripper',
    slug: 'arc-ceramic-pour-over-dripper',
    category: 'Brewers',
    description:
      'A heavy, heat-holding porcelain cone with spiral ribs for an even, steady drawdown. Uses standard cone filters. Size 01 brews one or two cups, size 02 up to four.',
    axes: {
      finish: ['Cream', 'Charcoal', 'Terracotta'],
      size: [
        { value: '01 · 1–2 cups', price: 28 },
        { value: '02 · 1–4 cups', price: 32 },
      ],
    },
    stock: { kind: 'partial', soldOut: ['Terracotta'] },
    addedDaysAgo: 130,
    art: {
      type: 'gear',
      drawing: 'dripper',
      color: FINISH_COLORS.Cream,
      accent: '#C2643A',
      backdrop: '#D9E0D2',
      shots: ['hero', 'alt', 'detail', 'scene'],
    },
    reviews: [
      {
        by: 'jonah',
        rating: 5,
        title: 'Beautiful and practical',
        body: 'Holds heat really well if you preheat it. Drawdown is consistent, about 3 minutes for 15 g.',
        daysAgo: 90,
      },
      {
        by: 'hana',
        rating: 4,
        title: 'Lovely glaze',
        body: 'The cream finish is gorgeous. Slightly heavy for travel, but that is the point.',
        daysAgo: 45,
      },
      {
        by: 'sofia',
        rating: 5,
        title: 'Upgraded from plastic',
        body: 'My coffee is noticeably more even than with my old plastic dripper.',
        daysAgo: 20,
      },
    ],
  },
  {
    name: 'Hourglass Glass Brewer',
    slug: 'hourglass-glass-brewer',
    category: 'Brewers',
    description:
      'Borosilicate glass brewer with an oiled walnut collar and leather tie. Thick bonded filters give an exceptionally clean, tea-like cup, and it doubles as a serving carafe. 25% off this month.',
    axes: {
      size: [
        { value: '3 cup · 450 ml', price: 42 },
        { value: '6 cup · 900 ml', price: 49 },
      ],
    },
    sale: 0.25,
    addedDaysAgo: 110,
    art: {
      type: 'gear',
      drawing: 'hourglass',
      color: '#B07A4A',
      accent: '#6B4226',
      backdrop: '#E8DCC8',
      shots: ['hero', 'alt', 'detail'],
    },
    reviews: [
      {
        by: 'chloe',
        rating: 5,
        title: 'A centrepiece',
        body: 'Looks great on the counter and makes a really clean cup. Guests always ask about it.',
        daysAgo: 60,
      },
      {
        by: 'marcus',
        rating: 3,
        title: 'Pretty, but fiddly to clean',
        body: 'Brews well, but the narrow neck makes it awkward to wash. Get a bottle brush.',
        daysAgo: 25,
      },
    ],
  },
  {
    name: 'Steep French Press',
    slug: 'steep-french-press',
    category: 'Brewers',
    description:
      'Double-mesh stainless filter for a full-bodied cup with far less sludge. Heat-resistant glass beaker in a steel frame. The 350 ml size makes one large mug, the 1 L serves a table.',
    axes: {
      finish: ['Brushed steel', 'Matte black'],
      size: [
        { value: '350 ml', price: 39 },
        { value: '1 L', price: 45 },
      ],
    },
    addedDaysAgo: 170,
    art: {
      type: 'gear',
      drawing: 'press',
      color: FINISH_COLORS['Brushed steel'],
      accent: '#2A2A2C',
      backdrop: '#DCD3E3',
      shots: ['hero', 'alt', 'scene'],
    },
    reviews: [
      {
        by: 'tomas',
        rating: 4,
        title: 'Much less sludge',
        body: 'The double filter really works. Still a bit of fine sediment in the last sip, which is normal.',
        daysAgo: 100,
      },
      {
        by: 'lukas',
        rating: 5,
        title: 'Solid build',
        body: 'Heavy frame, smooth plunger, nothing wobbles. Feels like it will last years.',
        daysAgo: 55,
      },
      {
        by: 'amara',
        rating: 4,
        title: 'Great size',
        body: 'The 1 L is perfect for weekend brunch. Wish the lid locked in place.',
        daysAgo: 27,
      },
    ],
  },
  {
    name: 'Stillwater Cold Brew Jar',
    slug: 'stillwater-cold-brew-jar',
    category: 'Brewers',
    description:
      'A 1 litre glass jar with a fine stainless mesh filter. Add coarse coffee and cold water, leave it in the fridge overnight, lift out the filter and pour. Fits in a fridge door.',
    price: 34,
    axes: {
      size: ['1 L'],
    },
    addedDaysAgo: 185,
    art: {
      type: 'gear',
      drawing: 'coldbrew',
      color: '#2A2A2C',
      accent: '#5B3216',
      backdrop: '#CFE0E8',
      shots: ['hero', 'detail'],
    },
    reviews: [
      {
        by: 'sam',
        rating: 5,
        title: 'Simple and effective',
        body: 'Fill, wait, pour. Filter is easy to rinse. Fits in my fridge door as promised.',
        daysAgo: 92,
      },
      {
        by: 'priya',
        rating: 4,
        title: 'Good jar',
        body: 'Makes great cold brew. The lid could seal a little tighter.',
        daysAgo: 70,
      },
    ],
  },
  {
    name: 'Ridge Stovetop Espresso Pot',
    slug: 'ridge-stovetop-espresso-pot',
    category: 'Brewers',
    description:
      'Classic eight-sided aluminium stovetop pot with a heat-proof handle. Makes strong, espresso-style coffee on gas or electric hobs. Use our espresso grind, fill to the valve and take it off the heat as soon as it gurgles.',
    axes: {
      size: [
        { value: '3 cup', price: 36 },
        { value: '6 cup', price: 44 },
      ],
    },
    addedDaysAgo: 60,
    art: {
      type: 'gear',
      drawing: 'moka',
      color: '#C7CACE',
      accent: '#232325',
      backdrop: '#F0D9C4',
      shots: ['hero', 'alt', 'scene'],
    },
    reviews: [
      {
        by: 'daniel',
        rating: 5,
        title: 'Just like my nonna’s',
        body: 'Brews exactly like the old one in my grandmother’s kitchen. Strong and sweet with Hearth.',
        daysAgo: 30,
      },
    ],
  },

  // ---------------------------------------------------------------------
  // Grinders
  // ---------------------------------------------------------------------
  {
    name: 'K1 Hand Grinder',
    slug: 'k1-hand-grinder',
    category: 'Grinders',
    description:
      '38 mm stainless conical burrs on dual bearings, with 40 clicks of adjustment from Turkish to cold brew. Grinds 20 g for pour-over in under a minute. The aluminium body has a knurled grip and the walnut knob is turned by hand.',
    axes: {
      finish: ['Graphite', 'Sand'],
    },
    price: 129,
    isFeatured: true,
    banner: {
      headline: 'Grind fresh, taste the difference',
      tagline: 'The K1 hand grinder: 38 mm steel burrs, 40 clicks, built to last.',
      background: '#2F3439',
      ink: '#F4EBDD',
    },
    addedDaysAgo: 45,
    art: {
      type: 'gear',
      drawing: 'hand-grinder',
      color: FINISH_COLORS.Graphite,
      accent: '#B07A4A',
      backdrop: '#E3D5C1',
      shots: ['hero', 'alt', 'detail', 'scene'],
    },
    reviews: [
      {
        by: 'jonah',
        rating: 5,
        title: 'Better than my old electric grinder',
        body: 'Grind consistency is excellent. My pour-overs got sweeter overnight.',
        daysAgo: 40,
      },
      {
        by: 'elena',
        rating: 5,
        title: 'Smooth as butter',
        body: 'The bearings make it effortless. Clicks are clearly marked and easy to count.',
        daysAgo: 28,
      },
      {
        by: 'marcus',
        rating: 4,
        title: 'Great for filter, slow for espresso',
        body: 'For espresso it takes a while, but the grind quality is there.',
        daysAgo: 17,
      },
      {
        by: 'lukas',
        rating: 5,
        title: 'Beautifully made',
        body: 'The walnut knob and the knurling feel premium. Travels with me everywhere.',
        daysAgo: 7,
      },
      {
        by: 'hana',
        rating: 4,
        title: 'Love it',
        body: 'Only wish the catch cup were a bit bigger for 30 g batches.',
        daysAgo: 2,
      },
    ],
  },
  {
    name: 'E64 Flat Burr Grinder',
    slug: 'e64-flat-burr-grinder',
    category: 'Grinders',
    description:
      'Our electric grinder for serious home baristas. 64 mm flat steel burrs, stepless adjustment and single dosing with almost no retention. Quiet, fast and precise from espresso to filter. Holiday price: 15% off.',
    axes: {
      finish: ['Matte black', 'White'],
    },
    price: 399,
    sale: 0.15,
    addedDaysAgo: 30,
    art: {
      type: 'gear',
      drawing: 'electric-grinder',
      color: FINISH_COLORS['Matte black'],
      accent: '#C2643A',
      backdrop: '#D8DEE4',
      shots: ['hero', 'alt', 'detail'],
    },
    reviews: [
      {
        by: 'amara',
        rating: 5,
        title: 'Endgame grinder',
        body: 'Retention is basically zero and the espresso is so much clearer than with my old conical.',
        daysAgo: 25,
      },
      {
        by: 'tomas',
        rating: 4,
        title: 'Excellent, a bit loud on light roasts',
        body: 'Fantastic grind quality. Light roasts make it work hard, but nothing worrying.',
        daysAgo: 13,
      },
    ],
  },
  {
    name: 'Pocket Travel Grinder',
    slug: 'pocket-travel-grinder',
    category: 'Grinders',
    description:
      'A slim hand grinder that fits inside most travel brewers, with a folding handle and 30 mm steel burrs. Perfect for camping and hotel rooms. Sold out; restocking in January.',
    axes: {
      finish: ['Matte black'],
    },
    price: 69,
    stock: { kind: 'sold-out' },
    addedDaysAgo: 220,
    art: {
      type: 'gear',
      drawing: 'travel-grinder',
      color: FINISH_COLORS['Matte black'],
      accent: '#C9A86A',
      backdrop: '#DDE6D8',
      shots: ['hero', 'alt'],
    },
    reviews: [
      {
        by: 'liam',
        rating: 4,
        title: 'Great for trips',
        body: 'Fits in my bag and grinds fine enough for a decent pour-over. Slow for espresso.',
        daysAgo: 160,
      },
      {
        by: 'sam',
        rating: 3,
        title: 'Does the job',
        body: 'Grind is fine, but the folding handle wobbles a bit. OK for the price.',
        daysAgo: 140,
      },
    ],
  },
  {
    name: 'K1 Replacement Burr Set',
    slug: 'k1-replacement-burr-set',
    category: 'Grinders',
    description:
      'A matched pair of hardened 38 mm stainless conical burrs for the K1 Hand Grinder. Most people never need them, but they are here if you grind a lot of espresso. Fits in five minutes with no tools.',
    price: 34,
    axes: {
      size: ['38 mm'],
    },
    addedDaysAgo: 44,
    art: {
      type: 'gear',
      drawing: 'burrs',
      color: '#C7CACE',
      accent: '#6B6F75',
      backdrop: '#E6E1DA',
      shots: ['hero', 'alt'],
    },
    reviews: [],
  },

  // ---------------------------------------------------------------------
  // Kettles & Scales
  // ---------------------------------------------------------------------
  {
    name: 'Pourline Electric Gooseneck Kettle',
    slug: 'pourline-electric-gooseneck-kettle',
    category: 'Kettles & Scales',
    description:
      'Temperature control to the degree, a 60-minute keep-warm and a counterweighted handle for slow, precise pouring. 0.9 L capacity, 1200 W, with a walnut lid knob.',
    price: 119,
    axes: {
      finish: ['Matte black', 'Cream', 'Stainless'],
    },
    stock: { kind: 'partial', soldOut: ['Cream'] },
    isFeatured: true,
    banner: {
      headline: 'Pour like a pro',
      tagline: 'The Pourline kettle: precise to the degree, balanced in the hand.',
      background: '#C9B79C',
      ink: '#2B1D14',
    },
    addedDaysAgo: 80,
    art: {
      type: 'gear',
      drawing: 'electric-kettle',
      color: FINISH_COLORS['Matte black'],
      accent: '#B07A4A',
      backdrop: '#E9DFD0',
      shots: ['hero', 'alt', 'detail', 'scene'],
    },
    reviews: [
      {
        by: 'maya',
        rating: 5,
        title: 'Pour control is perfect',
        body: 'The flow from the spout is slow and steady. Temperature hold is accurate to my thermometer.',
        daysAgo: 70,
      },
      {
        by: 'chloe',
        rating: 5,
        title: 'Gorgeous kettle',
        body: 'Matte black with the walnut knob looks so good. Heats up fast too.',
        daysAgo: 50,
      },
      {
        by: 'daniel',
        rating: 4,
        title: 'Excellent, small gripe',
        body: 'Brilliant kettle. The beep when it reaches temperature is quite loud and you cannot turn it off.',
        daysAgo: 34,
      },
      {
        by: 'priya',
        rating: 5,
        title: 'Use it for tea too',
        body: 'Being able to set 80 °C for green tea is a game changer. Best kitchen purchase this year.',
        daysAgo: 10,
      },
    ],
  },
  {
    name: 'Stovetop Gooseneck Kettle',
    slug: 'stovetop-gooseneck-kettle',
    category: 'Kettles & Scales',
    description:
      'A simple stainless gooseneck kettle with a built-in thermometer on the lid. Works on gas, electric and induction hobs.',
    axes: {
      size: [
        { value: '0.6 L', price: 45 },
        { value: '1 L', price: 52 },
      ],
    },
    addedDaysAgo: 175,
    art: {
      type: 'gear',
      drawing: 'stovetop-kettle',
      color: FINISH_COLORS.Stainless,
      accent: '#232325',
      backdrop: '#DCE5E1',
      shots: ['hero', 'alt'],
    },
    reviews: [
      {
        by: 'elena',
        rating: 4,
        title: 'Good kettle for the price',
        body: 'Pours nicely and works on my induction hob. The lid thermometer is a nice touch.',
        daysAgo: 120,
      },
      {
        by: 'liam',
        rating: 3,
        title: 'Handle gets warm',
        body: 'Pour is good, but the handle gets warm after boiling. Use a cloth.',
        daysAgo: 66,
      },
    ],
  },
  {
    name: 'Brew Scale with Timer',
    slug: 'brew-scale-with-timer',
    category: 'Kettles & Scales',
    description:
      'Weighs to 0.1 g up to 2 kg, with a built-in timer that starts automatically when you begin to pour. Silicone heat pad, USB-C charging and a bright display you can read through steam.',
    price: 54,
    axes: {
      finish: ['Black', 'White'],
    },
    addedDaysAgo: 100,
    art: {
      type: 'gear',
      drawing: 'scale',
      color: '#232325',
      accent: '#E8B04B',
      backdrop: '#E4DDD3',
      shots: ['hero', 'detail', 'scene'],
    },
    reviews: [
      {
        by: 'hana',
        rating: 5,
        title: 'Auto-start timer is great',
        body: 'Starts counting when I start pouring, so no more juggling buttons. Fast and accurate.',
        daysAgo: 58,
      },
      {
        by: 'jonah',
        rating: 4,
        title: 'Solid scale',
        body: 'Responsive and accurate. The battery lasts about three weeks of daily use.',
        daysAgo: 31,
      },
      {
        by: 'sofia',
        rating: 5,
        title: 'Essential',
        body: 'Weighing everything changed my coffee more than any new bag of beans.',
        daysAgo: 9,
      },
    ],
  },
  {
    name: 'Pocket Espresso Scale',
    slug: 'pocket-espresso-scale',
    category: 'Kettles & Scales',
    description:
      'A tiny 0.1 g scale that fits on a drip tray under your cup. Weighs your shot as it pours, with a 500 g limit and a water-resistant top.',
    price: 39,
    axes: {
      finish: ['Black'],
    },
    stock: { kind: 'low' },
    addedDaysAgo: 14,
    art: {
      type: 'gear',
      drawing: 'pocket-scale',
      color: '#232325',
      accent: '#8FD6A8',
      backdrop: '#E6D3C2',
      shots: ['hero', 'detail'],
    },
    reviews: [
      {
        by: 'amara',
        rating: 4,
        title: 'Fits my drip tray',
        body: 'Exactly what I needed for my small machine. Reacts a little slowly but is accurate.',
        daysAgo: 8,
      },
    ],
  },

  // ---------------------------------------------------------------------
  // Accessories
  // ---------------------------------------------------------------------
  {
    name: 'Cone Paper Filters',
    slug: 'cone-paper-filters',
    category: 'Accessories',
    description:
      'Oxygen-bleached white or unbleached natural cone filters, sized for our Arc dripper and other cone brewers. Rinse with hot water before brewing for the cleanest cup.',
    axes: {
      finish: ['White', 'Natural'],
      size: [
        { value: '01 · 100 pack', price: 6.5 },
        { value: '02 · 100 pack', price: 7 },
        { value: '02 · 300 pack', price: 18 },
      ],
    },
    addedDaysAgo: 230,
    art: {
      type: 'gear',
      drawing: 'filters',
      color: FINISH_COLORS.White,
      accent: '#D9C29C',
      backdrop: '#D7DCCB',
      shots: ['hero', 'alt'],
    },
    reviews: [
      {
        by: 'tomas',
        rating: 5,
        title: 'No papery taste',
        body: 'A quick rinse and there is no paper taste at all. The 300 pack is great value.',
        daysAgo: 140,
      },
      {
        by: 'maya',
        rating: 4,
        title: 'Good filters',
        body: 'Consistent drawdown. The natural ones need a bit more rinsing.',
        daysAgo: 75,
      },
    ],
  },
  {
    name: 'Stoneware Mug',
    slug: 'stoneware-mug',
    category: 'Accessories',
    description:
      'Wheel-thrown stoneware with a reactive glaze over a bare clay foot, so every mug is a little different. Dishwasher and microwave safe.',
    axes: {
      finish: ['Oatmeal', 'Sage', 'Espresso'],
      size: [
        { value: '240 ml', price: 22 },
        { value: '350 ml', price: 26 },
      ],
    },
    stock: { kind: 'partial', soldOut: ['Sage'] },
    addedDaysAgo: 10,
    art: {
      type: 'gear',
      drawing: 'mug',
      color: FINISH_COLORS.Oatmeal,
      accent: '#B07A4A',
      backdrop: '#C9D4C0',
      shots: ['hero', 'alt', 'detail'],
    },
    reviews: [
      {
        by: 'chloe',
        rating: 5,
        title: 'Lovely to hold',
        body: 'Heavy, warm and the glaze is beautiful. The 350 ml is a proper morning mug.',
        daysAgo: 6,
      },
      {
        by: 'sam',
        rating: 4,
        title: 'Nice but sold out in Sage',
        body: 'Got Oatmeal instead and I love it. Will buy Sage when it is back.',
        daysAgo: 3,
      },
    ],
  },
  {
    name: 'Calibrated Espresso Tamper',
    slug: 'calibrated-espresso-tamper',
    category: 'Accessories',
    description:
      'A spring-loaded tamper that clicks at 15 kg, so every shot gets the same pressure. Flat stainless base and a solid walnut handle. Measure your basket before choosing a size.',
    price: 59,
    axes: {
      size: ['53 mm', '58 mm'],
    },
    addedDaysAgo: 125,
    art: {
      type: 'gear',
      drawing: 'tamper',
      color: '#C7CACE',
      accent: '#7A4E2D',
      backdrop: '#EADFCF',
      shots: ['hero', 'alt', 'detail'],
    },
    reviews: [
      {
        by: 'lukas',
        rating: 5,
        title: 'Consistency up, channeling down',
        body: 'The click takes the guesswork out of tamping. My shots are much more consistent.',
        daysAgo: 80,
      },
      {
        by: 'marcus',
        rating: 4,
        title: 'Well made',
        body: 'Very solid. Check your basket size first: 58 mm is a tight fit in some baskets.',
        daysAgo: 42,
      },
    ],
  },
  {
    name: 'Airtight Coffee Canister',
    slug: 'airtight-coffee-canister',
    category: 'Accessories',
    description:
      'Push the lid down to squeeze out the air and keep your beans fresh for longer. A one-way valve lets CO₂ escape, and a date dial on the lid reminds you when you opened the bag.',
    axes: {
      finish: ['Matte black', 'Cream'],
      size: [
        { value: '250 g', price: 32 },
        { value: '500 g', price: 38 },
      ],
    },
    addedDaysAgo: 155,
    art: {
      type: 'gear',
      drawing: 'canister',
      color: FINISH_COLORS.Cream,
      accent: '#2B1D14',
      backdrop: '#D6CBBE',
      shots: ['hero', 'alt', 'scene'],
    },
    reviews: [
      {
        by: 'priya',
        rating: 5,
        title: 'Beans stay fresh',
        body: 'Noticeably fresher coffee in week three. The date dial is a small but clever touch.',
        daysAgo: 90,
      },
      {
        by: 'daniel',
        rating: 4,
        title: 'Works well',
        body: 'The 250 g size fits one bag exactly. Plunger lid takes a moment to get used to.',
        daysAgo: 48,
      },
      {
        by: 'hana',
        rating: 2,
        title: 'Valve stopped working',
        body: 'Worked well for a month, then the valve started sticking. Support sent a replacement lid quickly, though.',
        daysAgo: 20,
      },
    ],
  },
  {
    name: 'Barista Knock Box',
    slug: 'barista-knock-box',
    category: 'Accessories',
    description:
      'A heavy, non-slip knock box with a rubber-wrapped bar. Bang out your puck without denting your portafilter. The insert lifts out and goes in the dishwasher.',
    price: 44,
    axes: {
      finish: ['Matte black'],
    },
    addedDaysAgo: 90,
    art: {
      type: 'gear',
      drawing: 'knock-box',
      color: FINISH_COLORS['Matte black'],
      accent: '#4B3226',
      backdrop: '#E2D9CC',
      shots: ['hero', 'alt'],
    },
    reviews: [],
  },
];
