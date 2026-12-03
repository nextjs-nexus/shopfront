import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import heroImage from '@/assets/images/landing/hero-pour.webp';

const Hero = ({
  coffeeCount,
  gearCount,
}: {
  coffeeCount: number;
  gearCount: number;
}) => {
  return (
    <section className='dark relative flex min-h-[max(640px,100svh)] flex-col overflow-hidden bg-bean text-foreground'>
      <Image
        src={heroImage}
        alt='Hot water poured from a gooseneck kettle into a ceramic dripper by a window'
        fill
        preload
        placeholder='blur'
        sizes='100vw'
        className='object-cover object-[72%_50%] motion-safe:animate-drift'
      />
      {/* Keeps the words readable where the photograph's dark wall is cropped away */}
      <div className='absolute inset-0 bg-linear-to-r from-bean/85 via-bean/45 to-transparent md:via-bean/20' />

      <div className='relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pt-32 pb-20 md:px-10 md:pb-28'>
        <div className='flex max-w-2xl flex-col gap-7'>
          <p className='animate-rise text-sm uppercase tracking-[0.18em] text-latte'>
            Roasted Tuesday · Shipped Thursday
          </p>
          <h1 className='animate-rise text-[clamp(3.25rem,7vw,6.25rem)] leading-[0.96] [animation-delay:150ms]'>
            Specialty coffee, <i className='text-milk'>slowly</i> roasted
            for your morning pour.
          </h1>
          <p className='max-w-md animate-rise text-lg leading-relaxed text-milk/90 [animation-delay:300ms]'>
            {coffeeCount} coffees and {gearCount} pieces of brewing gear,
            from one small brick kiln.
          </p>
          <div className='flex animate-rise flex-wrap gap-3 [animation-delay:450ms]'>
            <Button asChild size='lg'>
              <Link href='/search?category=Single Origin Coffee'>Shop coffee</Link>
            </Button>
            <Button asChild size='lg' variant='outline' className='border-latte'>
              <Link href='/search?category=Brewers'>Find your brewer</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
