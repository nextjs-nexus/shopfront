// Generates photorealistic product photos with Google's Nano Banana image
// models, using the illustrations from generate-product-images.ts as design
// references so every photo stays on-brand.
//
//   npm run photos:generate -- <slug> [<slug> ...]          generate for review
//   npm run photos:generate -- <slug> --apply               use them on the site
//   npm run photos:generate -- <slug> --force               regenerate (costs again)
//   npm run photos:generate -- <slug> --out=.ai-photos/nb2  separate review folder,
//                                                           e.g. to compare models
//   npm run photos:generate -- --banners [<slug> ...]       home page banners
//   npm run photos:generate -- --banners --apply            use them on the site
//   npm run photos:generate -- --promo [--apply]            deal of the month image
//
// Needs GEMINI_API_KEY in .env. GEMINI_IMAGE_MODEL picks the model
// (default: Nano Banana Pro, which renders label text best).
//
// How the photos stay consistent:
// 1. The first shot is generated from the product's illustration, which fixes
//    the colours, label layout and text.
// 2. Every other shot gets that first photo as a reference, so it shows the
//    same product.
//
// Review output: .ai-photos/<slug>/<n>.webp (gitignored)
// --apply copies them to public/images/products/<slug>/, writes ai-photos.json
// next to them (generate-product-images.ts then leaves that product alone)
// and refreshes the blur placeholders.

import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import sharp from 'sharp';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  BRAND,
  catalog,
  type CatalogEntry,
  type CoffeeArt,
  type GearArt,
  type GearDrawing,
} from '../db/catalog';
import { bannerImagePath, productImagePaths } from '../db/sample-data';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const outArg = process.argv.find((arg) => arg.startsWith('--out='));
const REVIEW = path.resolve(ROOT, outArg ? outArg.slice('--out='.length) : '.ai-photos');
const PLACEHOLDERS_FILE = path.join(ROOT, 'lib', 'image-placeholders.json');

const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3-pro-image';
const OUTPUT_SIZE = 1200;
const BANNER_WIDTH = 1920;
// The model's native 21:9, so nothing gets cropped off
const BANNER_HEIGHT = 823;

// The deal of the month on the home page features this product
const PROMO_SLUG = 'e64-flat-burr-grinder';
const PROMO_PATH = '/images/promo.jpg';

// Shared look for every photo in the store
const STYLE = `
Photorealistic commercial product photography for a premium specialty coffee
brand called "${BRAND}". Shot on a full-frame camera with a 90 mm lens, soft
diffused daylight from the left, gentle natural shadows, true-to-life colours,
crisp focus on the product, calm and minimal Scandinavian styling. Square
1:1 composition with breathing room around the product. The product rests
on the surface with a natural contact shadow; nothing floats. Show only the
product and the props explicitly described: no gift boxes, packaging or
other products. No people, no hands, no extra logos or brand names, no
watermarks, and no text other than the printed packaging text described;
never put captions or text on the background.`;

// What each piece of gear physically is, so the model doesn't have to guess
// from the flat illustration
const GEAR: Record<GearDrawing, string> = {
  dripper:
    'a glazed porcelain cone pour-over coffee dripper with spiral ribs inside, a round flat base and a loop handle',
  hourglass:
    'an hourglass-shaped borosilicate glass pour-over coffee brewer with a walnut wood collar tied around the waist with a thin leather cord and wooden bead',
  press:
    'a French press with a clear glass beaker in a metal frame, a lid with a round knob on a plunger rod, and a curved handle',
  coldbrew:
    'a tall 1 litre glass cold brew jar with a cylindrical fine stainless steel mesh filter inside and a matte black screw lid',
  moka: 'a classic eight-sided aluminium stovetop espresso pot with a black heat-proof handle and black lid knob',
  'hand-grinder':
    'a cylindrical aluminium manual coffee grinder with a diamond-knurled grip band, a folding steel crank arm on top and a turned walnut knob',
  'travel-grinder':
    'a slim cylindrical manual travel coffee grinder with a folding crank handle and a small wooden knob',
  'electric-grinder':
    'a compact electric flat-burr coffee grinder with a small clear bean hopper on top, a round grind-size dial on the front and a stainless steel catch cup under the spout',
  burrs:
    'a matched pair of hardened stainless steel conical coffee grinder burrs: an outer ring burr with fine teeth and an inner cone burr with spiral blades',
  'electric-kettle':
    'an electric gooseneck pour-over kettle with a thin curved spout, a walnut lid knob, a handle with a walnut grip, standing on a heating base with a small temperature display',
  'stovetop-kettle':
    'a stainless steel stovetop gooseneck kettle with a thin curved spout, a small dial thermometer in the lid and exactly one handle: a single black arch over the top of the lid, with no handle on the side or back',
  scale:
    'a slim rectangular coffee brewing scale with a silicone top pad and a small backlit display showing 18.0 g and a 2:45 timer',
  'pocket-scale':
    'a small square pocket espresso scale with a backlit display showing 36.2 g',
  filters:
    'a neat fanned stack of cone-shaped paper coffee filters with crimped seams',
  mug: 'a hand-thrown stoneware coffee mug with a speckled reactive glaze, a bare unglazed clay foot and a loop handle, filled with black coffee',
  tamper:
    'a calibrated espresso tamper with a flat polished stainless steel base and a rounded solid walnut handle',
  canister:
    'a cylindrical airtight coffee storage canister with a press-down lid, a small date dial on the lid and a printed band reading "KILN & CREMA"',
  'knock-box':
    'a heavy espresso knock box with a rubber-wrapped bar across the top opening and a few spent coffee pucks inside',
};

type Shot = {
  prompt: string;
  references: string[];
  aspectRatio?: string;
};

function roastWord(entry: CatalogEntry) {
  return (entry.axes.roast ?? [])
    .map((roast) => (typeof roast === 'object' ? roast.value : roast))
    .join(' and ')
    .toLowerCase();
}

function firstValue(values: CatalogEntry['axes']['weight']) {
  const first = values?.[0];
  return typeof first === 'object' ? first.value : (first ?? '');
}

function coffeeShots(entry: CatalogEntry, art: CoffeeArt, illustrations: string[], hero: string): Shot[] {
  const roast = roastWord(entry);
  const notes = (entry.tastingNotes ?? []).join(', ');
  const front = `
The product is a matte stand-up coffee pouch in ${art.bag} with a zip-lock
top, a small round degassing valve and a cream paper label. The label reads,
exactly: "${BRAND.toUpperCase()}" (small spaced capitals), then
"${art.title}" (large serif italic), then "${art.subtitle.toUpperCase()}",
three roast dots, "${roastWord(entry).toUpperCase()} ROAST" and
"${firstValue(entry.axes.weight)}". Above the label there is a small arch-shaped
kiln icon in ${art.accent}. Keep the exact colours and label layout of the
reference illustration, but make it look like a real printed bag.`;

  return art.shots.map((shot, index) => {
    switch (shot) {
      case 'front':
        return {
          prompt: `${front}
Studio shot: the bag stands upright facing the camera on a seamless backdrop
in a pale tint of ${art.bag}, with a few roasted ${roast} coffee beans
scattered on the surface in front of it.`,
          references: [illustrations[index]],
        };
      case 'back':
        return {
          prompt: `Show the back of the exact same coffee bag from the first reference
photo, turned slightly to the left. The back label reads "TASTING NOTES",
then ${notes}, then "ORIGIN" and ${entry.origin ?? 'House blend'}.
Seamless backdrop in a soft tint of ${art.accent}, a few beans nearby.`,
          references: [hero, illustrations[index]],
        };
      case 'beans':
        return {
          prompt: `Close-up macro photo of freshly roasted ${roast} roast coffee beans
filling the frame, shallow depth of field, rich oils and texture. A small
cream card lies on the beans in the lower left, printed with "${art.title}"
in serif italic and "${notes.toUpperCase()}" underneath in small capitals,
matching the label typography of the bag in the reference photo.`,
          references: [hero],
        };
      default:
        return {
          prompt: `Top-down flat lay on a light oak table: the exact same coffee bag from
the reference photo lies on the left, angled slightly. On the right a white
ceramic cup on a saucer holds a flat white with a latte art heart, a small
teaspoon on the saucer, and a few coffee beans scattered around.`,
          references: [hero],
        };
    }
  });
}

function gearShots(entry: CatalogEntry, art: GearArt, illustrations: string[], hero: string, extraRefs: string[]): Shot[] {
  const finishes = (entry.axes.finish ?? []).map((f) =>
    typeof f === 'object' ? f.value : f
  );
  const item = GEAR[art.drawing];
  const finish = finishes[0] ? ` in a ${finishes[0].toLowerCase()} finish` : '';

  return art.shots.map((shot, index) => {
    switch (shot) {
      case 'hero':
        return {
          prompt: `The product is ${item}${finish}, sold as the "${entry.name}". Match the
proportions of the reference illustration, but make it a real, well-made
object with believable materials.${
            finishes[0]
              ? ` Its finish must be ${finishes[0].toLowerCase()}, even where the illustration uses another colour.`
              : ''
          } Studio shot: the product stands centred on a seamless warm cream
backdrop.`,
          references: [illustrations[index]],
        };
      case 'alt':
        return finishes[1]
          ? {
              prompt: `The exact same product as in the reference photo (${item}), but in a
${finishes[1].toLowerCase()} finish, centred on a seamless backdrop in ${art.backdrop},
with a few roasted coffee beans on the surface.`,
              references: [hero],
            }
          : {
              prompt: `The exact same product as in the reference photo (${item}), turned slightly,
on a seamless backdrop in ${art.backdrop}, with a few roasted coffee beans on
the surface.`,
              references: [hero],
            };
      case 'detail':
        return {
          prompt: `Close-up detail photo of the exact same product as in the reference
photo, fully assembled and standing exactly as in the reference, with no
parts removed, loose or lying separately. Crop tightly on its most
distinctive part to show the materials and craftsmanship, shallow depth of
field, same warm cream backdrop.`,
          references: [hero],
        };
      default:
        return {
          prompt: `Lifestyle photo on a light kitchen counter in soft morning light: the
exact same product from the first reference photo in use, with the coffee
bag from the second reference photo standing behind it and a speckled
stoneware mug of coffee beside it.`,
          references: [hero, ...extraRefs],
        };
    }
  });
}

// ---------------------------------------------------------------------------

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function imagePart(file: string) {
  // Send references as PNG at a modest size to keep requests small
  const data = await sharp(file).resize(1024, 1024, { fit: 'inside' }).png().toBuffer();
  return { inlineData: { mimeType: 'image/png', data: data.toString('base64') } };
}

async function generate(shot: Shot) {
  const parts = [
    ...(await Promise.all(shot.references.map(imagePart))),
    { text: `${STYLE}\n\n${shot.prompt}` },
  ];

  for (let attempt = 1; ; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: [{ role: 'user', parts }],
        config: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: shot.aspectRatio ?? '1:1',
            imageSize: '2K',
          },
        },
      });

      const image = response.candidates?.[0]?.content?.parts?.find(
        (part) => part.inlineData?.data
      );

      if (!image?.inlineData?.data) {
        const reason =
          response.candidates?.[0]?.finishReason ?? response.text ?? 'no image returned';
        throw new Error(`Model returned no image: ${reason}`);
      }

      return Buffer.from(image.inlineData.data, 'base64');
    } catch (error) {
      const status = (error as { status?: number }).status;
      const retryable = status === 429 || (status !== undefined && status >= 500);
      if (!retryable || attempt >= 3) throw error;

      console.log(`  ${status}, retrying in ${attempt * 10}s…`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 10_000));
    }
  }
}

async function saveWebp(
  input: Buffer,
  file: string,
  width = OUTPUT_SIZE,
  height = OUTPUT_SIZE
) {
  await mkdir(path.dirname(file), { recursive: true });
  await sharp(input)
    .resize(width, height, { fit: 'cover' })
    .webp({ quality: 84, effort: 5 })
    .toFile(file);
}

async function blurDataURL(file: string) {
  const tiny = await sharp(file).resize(16, 16, { fit: 'inside' }).webp({ quality: 50 }).toBuffer();
  return `data:image/webp;base64,${tiny.toString('base64')}`;
}

function publicFile(publicPath: string) {
  return path.join(PUBLIC, publicPath);
}

async function generateProduct(entry: CatalogEntry, force: boolean) {
  const dir = path.join(REVIEW, entry.slug);
  const illustrations = productImagePaths(entry.slug, entry.art.shots.length).map(publicFile);
  const outputs = illustrations.map((_, i) => path.join(dir, `${i + 1}.webp`));
  const hero = outputs[0];

  // Gear scenes include the house espresso bag; use its photo when it exists
  const hearthPhoto = path.join(REVIEW, 'hearth-espresso-blend', '1.webp');
  const hearthRef = existsSync(hearthPhoto)
    ? hearthPhoto
    : publicFile(productImagePaths('hearth-espresso-blend', 1)[0]);

  const shots =
    entry.art.type === 'bag'
      ? coffeeShots(entry, entry.art, illustrations, hero)
      : gearShots(entry, entry.art, illustrations, hero, [hearthRef]);

  let made = 0;

  for (let i = 0; i < shots.length; i++) {
    if (!force && existsSync(outputs[i])) {
      console.log(`  ${i + 1}/${shots.length} exists, skipping`);
      continue;
    }

    console.log(`  ${i + 1}/${shots.length} generating (${entry.art.shots[i]})…`);
    const image = await generate(shots[i]);
    await saveWebp(image, outputs[i]);
    made++;
  }

  await writeFile(
    path.join(dir, 'ai-photos.json'),
    JSON.stringify(
      {
        model: MODEL,
        generatedAt: new Date().toISOString(),
        shots: entry.art.shots,
        prompts: shots.map((shot) => shot.prompt.replace(/\s+/g, ' ').trim()),
      },
      null,
      2
    ) + '\n'
  );

  return made;
}

async function applyProduct(entry: CatalogEntry) {
  const dir = path.join(REVIEW, entry.slug);
  const targets = productImagePaths(entry.slug, entry.art.shots.length);
  const placeholders = JSON.parse(await readFile(PLACEHOLDERS_FILE, 'utf8'));

  for (let i = 0; i < targets.length; i++) {
    const source = path.join(dir, `${i + 1}.webp`);
    if (!existsSync(source)) {
      throw new Error(`${entry.slug}: ${source} is missing, generate it first`);
    }

    await copyFile(source, publicFile(targets[i]));
    placeholders[targets[i]] = await blurDataURL(source);
  }

  await copyFile(
    path.join(dir, 'ai-photos.json'),
    path.join(path.dirname(publicFile(targets[0])), 'ai-photos.json')
  );
  await writeFile(PLACEHOLDERS_FILE, JSON.stringify(placeholders, null, 2) + '\n');
  console.log(`  applied ${targets.length} photos`);
}

// ---------------------------------------------------------------------------
// Home page banners
// ---------------------------------------------------------------------------

// Marker that tells generate-product-images.ts to keep a photo banner
function bannerMarkerPath(slug: string) {
  return publicFile(`/images/banners/${slug}.ai.json`);
}

function bannerShot(entry: CatalogEntry): Shot {
  const banner = entry.banner!;

  return {
    aspectRatio: '21:9',
    // Only the product photo: an illustrated draft as a second reference
    // made the model copy its flat colour blocks into split layouts
    references: [publicFile(productImagePaths(entry.slug, 1)[0])],
    prompt: `
Wide website hero banner photograph for the "${entry.name}". The product
must look exactly like the one in the reference photo. The backdrop wall and
surface are in tones of ${banner.background}, lit softly so the colour
gradually deepens towards the edges. Show the whole product with space above
it; nothing touches the edges of the frame. It must be one continuous photograph: the
same backdrop and light run seamlessly from the left edge to the right
edge, with no panels, boxes, borders or hard vertical splits.

Layout: the product sits in the right third of the frame on a surface in a
softly lit, styled scene with a few fitting props (roasted coffee beans, a
linen cloth, a ceramic cup), with depth of field falling off behind it. The
left half is calm, uncluttered background with room for text.

Printed on the left half, cleanly typeset, in ${banner.ink}:
a small spaced-capitals line "${BRAND.toUpperCase()}",
then the headline "${banner.headline}" in a large elegant serif italic,
then the line "${banner.tagline}" in a small clean sans-serif.
Spell every word exactly as given, and print each line exactly once,
without repeating or adding words. Keep the bottom-centre strip of the
image (the lowest 15%) free of text and of important details, because the
website overlays the product name there.`,
  };
}

function bannerEntries(slugs: string[]) {
  const entries = catalog.filter((entry) => entry.banner);
  if (slugs.length === 0) return entries;

  return slugs.map((slug) => {
    const entry = entries.find((candidate) => candidate.slug === slug);
    if (!entry) throw new Error(`${slug} has no banner in db/catalog.ts`);
    return entry;
  });
}

async function generateBanner(entry: CatalogEntry, force: boolean) {
  const output = path.join(REVIEW, 'banners', `${entry.slug}.webp`);

  if (!force && existsSync(output)) {
    console.log('  exists, skipping');
    return 0;
  }

  const shot = bannerShot(entry);
  console.log('  generating banner…');
  const image = await generate(shot);
  await saveWebp(image, output, BANNER_WIDTH, BANNER_HEIGHT);

  await writeFile(
    path.join(REVIEW, 'banners', `${entry.slug}.ai.json`),
    JSON.stringify(
      {
        model: MODEL,
        generatedAt: new Date().toISOString(),
        prompt: shot.prompt.replace(/\s+/g, ' ').trim(),
      },
      null,
      2
    ) + '\n'
  );

  return 1;
}

async function applyBanner(entry: CatalogEntry) {
  const source = path.join(REVIEW, 'banners', `${entry.slug}.webp`);
  if (!existsSync(source)) {
    throw new Error(`${entry.slug}: ${source} is missing, generate it first`);
  }

  const target = bannerImagePath(entry.slug);
  const placeholders = JSON.parse(await readFile(PLACEHOLDERS_FILE, 'utf8'));

  await copyFile(source, publicFile(target));
  await copyFile(
    path.join(REVIEW, 'banners', `${entry.slug}.ai.json`),
    bannerMarkerPath(entry.slug)
  );
  placeholders[target] = await blurDataURL(source);
  await writeFile(PLACEHOLDERS_FILE, JSON.stringify(placeholders, null, 2) + '\n');
  console.log('  applied banner');
}

// ---------------------------------------------------------------------------
// Deal of the month image
// ---------------------------------------------------------------------------

function promoShot(): Shot {
  const entry = catalog.find((product) => product.slug === PROMO_SLUG)!;

  return {
    aspectRatio: '3:2',
    references: [publicFile(productImagePaths(entry.slug, 1)[0])],
    prompt: `
Lifestyle photo for a "deal of the month" promotion of the "${entry.name}".
The grinder must look exactly like the one in the reference photo. It stands
on a light oak kitchen counter in warm late-morning window light, slightly
off-centre, with a small glass of freshly pulled espresso with golden crema,
a few roasted coffee beans and a folded linen cloth beside it. A softly
blurred kitchen in the background. Inviting, warm and premium; the whole
grinder is in frame with space around it. No text, prices or badges.`,
  };
}

async function generatePromo(force: boolean) {
  const output = path.join(REVIEW, 'promo.jpg');

  if (!force && existsSync(output)) {
    console.log('  exists, skipping');
    return 0;
  }

  const shot = promoShot();
  console.log('  generating promo…');
  const image = await generate(shot);

  await mkdir(REVIEW, { recursive: true });
  await sharp(image)
    .resize(1200, 800, { fit: 'cover' })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(output);

  await writeFile(
    path.join(REVIEW, 'promo.ai.json'),
    JSON.stringify(
      {
        model: MODEL,
        generatedAt: new Date().toISOString(),
        product: PROMO_SLUG,
        prompt: shot.prompt.replace(/\s+/g, ' ').trim(),
      },
      null,
      2
    ) + '\n'
  );

  return 1;
}

async function applyPromo() {
  const source = path.join(REVIEW, 'promo.jpg');
  if (!existsSync(source)) {
    throw new Error(`${source} is missing, generate it first`);
  }

  await copyFile(source, publicFile(PROMO_PATH));
  // Tells generate-product-images.ts to keep this photo
  await copyFile(
    path.join(REVIEW, 'promo.ai.json'),
    publicFile('/images/promo.ai.json')
  );
  console.log('  applied promo');
}

// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const force = args.includes('--force');
  const banners = args.includes('--banners');
  const slugs = args.filter((arg) => !arg.startsWith('--'));

  if (!apply && !process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is not set in .env');
    process.exit(1);
  }

  if (args.includes('--promo')) {
    console.log('promo:');

    if (apply) {
      await applyPromo();
    } else {
      const made = await generatePromo(force);
      console.log(
        `\nGenerated ${made} promo image with ${MODEL}. Review ${path.relative(ROOT, REVIEW)}/promo.jpg, then rerun with --apply.`
      );
    }
    return;
  }

  if (banners) {
    let made = 0;

    for (const entry of bannerEntries(slugs)) {
      console.log(`${entry.slug}:`);
      if (apply) {
        await applyBanner(entry);
      } else {
        made += await generateBanner(entry, force);
      }
    }

    if (!apply) {
      console.log(
        `\nGenerated ${made} banners with ${MODEL}. Review them in ${path.relative(ROOT, REVIEW)}/banners/, then rerun with --apply.`
      );
    }
    return;
  }

  if (slugs.length === 0) {
    console.error(
      'Usage: npm run photos:generate -- <slug> [<slug> ...] [--apply] [--force]\n' +
        '       npm run photos:generate -- --banners [<slug> ...] [--apply] [--force]'
    );
    process.exit(1);
  }

  let made = 0;

  for (const slug of slugs) {
    const entry = catalog.find((product) => product.slug === slug);
    if (!entry) throw new Error(`Unknown product: ${slug}`);

    console.log(`${slug}:`);
    if (apply) {
      await applyProduct(entry);
    } else {
      made += await generateProduct(entry, force);
    }
  }

  if (!apply) {
    console.log(
      `\nGenerated ${made} images with ${MODEL}. Review them in ${path.relative(ROOT, REVIEW)}/, then rerun with --apply.`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
