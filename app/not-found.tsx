import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import beansImage from '@/assets/images/landing/beans-macro.webp';

const NotFoundPage = () => {
  return (
    <div className='grid min-h-screen lg:grid-cols-2'>
      <div className='flex flex-col items-start justify-center gap-6 p-8 md:p-16'>
        <Link href='/' aria-label='Kiln & Crema home'>
          <Image src='/images/logo.svg' width={52} height={52} alt='' preload />
        </Link>
        <p className='text-sm uppercase tracking-[0.18em] text-muted-foreground'>
          Error 404
        </p>
        <h1 className='animate-rise text-[clamp(3rem,6vw,5rem)] leading-[0.95]'>
          This page has <i>gone cold.</i>
        </h1>
        <p className='max-w-md text-lg text-muted-foreground'>
          We couldn&rsquo;t find what you were looking for. The coffee is
          still fresh, though.
        </p>
        <div className='flex flex-wrap gap-3'>
          <Button asChild size='lg'>
            <Link href='/'>Back to the shop</Link>
          </Button>
          <Button asChild size='lg' variant='outline'>
            <Link href='/search'>Browse everything</Link>
          </Button>
        </div>
      </div>
      <div className='relative hidden overflow-hidden bg-bean lg:block'>
        <Image
          src={beansImage}
          alt='Freshly roasted coffee beans'
          fill
          placeholder='blur'
          sizes='50vw'
          className='object-cover motion-safe:animate-drift'
        />
      </div>
    </div>
  );
};

export default NotFoundPage;
