import Image, { type StaticImageData } from 'next/image';
import cherries from '@/assets/images/landing/chapter-cherries.webp';
import drying from '@/assets/images/landing/chapter-drying.webp';
import roasting from '@/assets/images/landing/hero-roaster.webp';
import cupping from '@/assets/images/landing/chapter-cupping.webp';

type Chapter = {
  title: string;
  text: string;
  image: StaticImageData;
  alt: string;
};

const CHAPTERS: Chapter[] = [
  {
    title: 'Picked',
    text: 'Ripe cherries are picked by hand on the farms we buy from, often over several passes.',
    image: cherries,
    alt: 'Ripe red coffee cherries on a branch',
  },
  {
    title: 'Dried',
    text: 'Raked on raised beds for two to three weeks, until the beans rattle in their parchment.',
    image: drying,
    alt: 'Coffee drying on raised beds on a hillside farm',
  },
  {
    title: 'Roasted',
    text: 'Every Tuesday in our brick kiln, in batches small enough to taste each one.',
    image: roasting,
    alt: 'Freshly roasted beans tumbling into a cooling tray',
  },
  {
    title: 'Cupped',
    text: 'Every batch is cupped before it is bagged, then rested two days and shipped.',
    image: cupping,
    alt: 'A row of cupping bowls on an oak table',
  },
];

const OriginStory = () => {
  return (
    <section className='dark bg-espresso text-foreground'>
      <div className='mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32'>
        <h2 className='mb-14 max-w-3xl text-[clamp(2.5rem,4.5vw,3.75rem)] leading-none'>
          From cherry to <i className='text-milk'>cup</i>
        </h2>
        <ol className='grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4'>
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.title} className='card-lift flex flex-col gap-5'>
              <div className='overflow-hidden rounded-lg'>
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  placeholder='blur'
                  sizes='(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
                  className='card-zoom aspect-4/5 w-full object-cover'
                />
              </div>
              <div className='flex flex-col gap-2 border-t border-border pt-5'>
                <span className='font-heading font-medium text-lg text-latte italic'>
                  0{index + 1}
                </span>
                <h3 className='text-3xl leading-none'>{chapter.title}</h3>
                <p className='leading-relaxed text-muted-foreground'>
                  {chapter.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default OriginStory;
