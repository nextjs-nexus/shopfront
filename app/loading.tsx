import Image from 'next/image';

// The logo breathes while a page loads; no GIF, so it matches both themes
const LoadingPage = () => {
  return (
    <div className='flex h-screen w-full flex-col items-center justify-center gap-5'>
      <Image
        src='/images/logo.svg'
        width={64}
        height={64}
        alt=''
        className='animate-pulse'
      />
      <p className='text-sm uppercase tracking-[0.18em] text-muted-foreground'>
        Loading…
      </p>
    </div>
  );
};

export default LoadingPage;
