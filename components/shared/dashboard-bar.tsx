import Image from 'next/image';
import Link from 'next/link';
import { APP_NAME } from '@/lib/constants';

// The espresso bar on top of the account and admin pages, matching the
// store header
const DashboardBar = ({
  label,
  nav,
  actions,
}: {
  label: string;
  nav: React.ReactNode;
  actions: React.ReactNode;
}) => {
  return (
    <div className='dark sticky top-0 z-20 border-b border-border bg-espresso/95 text-foreground backdrop-blur-sm'>
      <div className='mx-auto flex min-h-20 max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3 md:px-10'>
        <Link
          href='/'
          aria-label={`${APP_NAME} home`}
          className='group flex items-center gap-3'
        >
          <Image
            src='/images/logo-light.svg'
            height={34}
            width={34}
            alt=''
            className='transition-transform duration-500 ease-out group-hover:-rotate-6'
          />
          <span className='hidden font-heading font-medium text-2xl leading-none sm:block'>
            Kiln <i className='text-latte'>&amp;</i> Crema
          </span>
        </Link>
        <span className='hidden rounded-full border border-border px-3 py-1 text-xs uppercase tracking-[0.16em] text-muted-foreground md:block'>
          {label}
        </span>
        {nav}
        <div className='ml-auto flex items-center gap-3'>{actions}</div>
      </div>
    </div>
  );
};

export default DashboardBar;
