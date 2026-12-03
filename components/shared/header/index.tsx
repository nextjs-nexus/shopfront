import Image from 'next/image';
import Link from 'next/link';
import { APP_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';
import Menu from './menu';
import CategoryDrawer from './category-drawer';
import Search from './search';

const NAV_LINKS = [
  { href: '/search?category=Single Origin Coffee', label: 'Single origin' },
  { href: '/search?category=Blends %26 Espresso', label: 'Blends' },
  { href: '/search?category=Brewers', label: 'Brewers' },
  { href: '/search', label: 'Shop all' },
];

// The header always uses the dark (espresso) tokens, so its buttons, inputs
// and badges read on it in both themes. On the home page it lies over the
// hero photograph instead of on its own bar.
const Header = ({ overlay = false }: { overlay?: boolean }) => {
  return (
    <header
      className={cn(
        'dark w-full text-foreground',
        overlay
          ? 'absolute inset-x-0 top-0 z-20 bg-transparent'
          : 'sticky top-0 z-20 border-b border-border bg-espresso/95 backdrop-blur-sm'
      )}
    >
      <div className='mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-5 md:px-10'>
        <div className='flex items-center gap-3'>
          <CategoryDrawer />
          <Link
            href='/'
            aria-label={`${APP_NAME} home`}
            className='group flex items-center gap-3'
          >
            <Image
              src='/images/logo-light.svg'
              alt=''
              height={36}
              width={36}
              preload
              className='transition-transform duration-500 ease-out group-hover:-rotate-6'
            />
            <span className='font-heading font-medium text-2xl leading-none whitespace-nowrap'>
              Kiln <i className='text-latte'>&amp;</i> Crema
            </span>
          </Link>
        </div>
        <nav aria-label='Shop' className='hidden xl:flex items-center gap-7 text-[15px]'>
          {NAV_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className='link-draw py-1'>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className='flex items-center gap-2'>
          <div className='hidden md:block'>
            <Search />
          </div>
          <Menu />
        </div>
      </div>
    </header>
  );
};

export default Header;
