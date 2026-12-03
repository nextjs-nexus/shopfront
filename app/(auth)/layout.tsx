import Image from 'next/image';
import kettleImage from '@/assets/images/landing/kettle-steam.webp';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='grid min-h-screen w-full lg:grid-cols-2'>
      <div className='dark relative hidden overflow-hidden bg-bean lg:block'>
        <Image
          src={kettleImage}
          alt='A gooseneck kettle steaming beside a dripper and scale'
          fill
          placeholder='blur'
          sizes='50vw'
          className='object-cover motion-safe:animate-drift'
        />
        <div className='absolute inset-x-0 bottom-0 bg-linear-to-t from-bean/90 to-transparent p-12 pt-40'>
          <p className='max-w-md animate-rise font-heading font-medium text-4xl leading-tight text-foam [animation-delay:200ms]'>
            Good coffee starts with <i className='text-latte'>a slow pour.</i>
          </p>
        </div>
      </div>
      <div className='flex-center p-5 md:p-10'>
        <div className='w-full animate-rise'>{children}</div>
      </div>
    </div>
  );
}
