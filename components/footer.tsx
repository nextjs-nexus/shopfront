import Link from 'next/link';
import Image from 'next/image';
import { APP_NAME } from '@/lib/constants';

const FOOTER_LINKS = [
  {
    title: 'Shop',
    links: [
      { href: '/search?category=Single Origin Coffee', label: 'Single origin' },
      { href: '/search?category=Blends %26 Espresso', label: 'Blends & espresso' },
      { href: '/search?category=Brewers', label: 'Brewers' },
      { href: '/search?category=Grinders', label: 'Grinders' },
    ],
  },
  {
    title: 'Your account',
    links: [
      { href: '/cart', label: 'Cart' },
      { href: '/user/orders', label: 'Orders' },
      { href: '/user/profile', label: 'Profile' },
    ],
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='dark bg-bean text-foreground'>
      <div className='mx-auto flex max-w-7xl flex-col gap-16 px-5 pt-20 pb-10 md:px-10'>
        <div className='flex flex-col justify-between gap-12 lg:flex-row'>
          <div className='flex max-w-sm flex-col gap-5'>
            <Image src='/images/logo-light.svg' alt='' width={52} height={52} />
            <p className='text-lg leading-relaxed text-muted-foreground'>
              Small-batch specialty coffee and the gear to brew it well,
              roasted every Tuesday in our brick kiln.
            </p>
          </div>
          <div className='grid grid-cols-2 gap-12 sm:gap-20'>
            {FOOTER_LINKS.map((group) => (
              <div key={group.title} className='flex flex-col gap-3'>
                <h2 className='font-sans text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground'>
                  {group.title}
                </h2>
                <ul className='flex flex-col gap-2'>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className='link-draw py-1'>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p
          aria-hidden='true'
          className='font-heading font-medium text-[clamp(4rem,13vw,11rem)] leading-[0.85] tracking-tight text-foam select-none'
        >
          Kiln <i className='text-caramel'>&amp;</i> Crema
        </p>
        <div className='flex flex-col justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row'>
          <span>
            © {currentYear} {APP_NAME}. All rights reserved.
          </span>
          <span>A fictional roaster, built as a Next.js demo store.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
