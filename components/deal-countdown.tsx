import Link from 'next/link';
import Image from 'next/image';
import { Button } from './ui/button';
import CountdownTimer from './countdown-timer';
import { formatCurrency } from '@/lib/utils';
import { blurProps } from '@/lib/image-placeholders';

type DealProduct = {
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string | null;
};

const PROMO_IMAGE = '/images/promo.jpg';

// A latte-coloured band between the espresso and foam sections
const DealCountdown = ({ product }: { product: DealProduct }) => {
  const price = Number(product.price);
  const fullPrice = product.compareAtPrice
    ? Number(product.compareAtPrice)
    : null;
  const percentOff =
    fullPrice && fullPrice > price
      ? Math.round((1 - price / fullPrice) * 100)
      : null;
  const href = `/product/${product.slug}`;

  return (
    <section className='bg-latte text-espresso'>
      <div className='mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:px-10 md:py-28 lg:grid-cols-2 lg:gap-20'>
        <div className='flex flex-col gap-6'>
          <p className='text-sm uppercase tracking-[0.18em] text-roast'>
            Deal of the month{percentOff ? ` · ${percentOff}% off` : ''}
          </p>
          <h2 className='text-[clamp(2.75rem,5vw,4.25rem)] leading-[0.98]'>
            <Link href={href} className='link-draw'>
              {product.name}
            </Link>
          </h2>
          <p className='max-w-lg text-lg leading-relaxed text-roast'>
            Café-grade grinding for your counter. 64 mm flat steel burrs give
            an even grind from espresso to filter, stepless adjustment lets
            you dial in every bean, and single dosing leaves next to nothing
            behind.
          </p>

          <p className='flex items-baseline gap-3'>
            <span className='text-3xl font-medium'>
              {formatCurrency(product.price)}
            </span>
            {fullPrice && percentOff && (
              <s className='text-lg text-roast/80'>
                {formatCurrency(fullPrice)}
              </s>
            )}
          </p>

          <CountdownTimer />

          <div>
            <Button asChild size='lg'>
              <Link href={href}>Shop the E64</Link>
            </Button>
          </div>
        </div>

        <Link
          href={href}
          tabIndex={-1}
          aria-hidden='true'
          className='card-lift block overflow-hidden rounded-lg'
        >
          <Image
            src={PROMO_IMAGE}
            alt=''
            width={1200}
            height={800}
            sizes='(min-width: 1024px) 50vw, 100vw'
            className='card-zoom h-auto w-full'
            {...blurProps(PROMO_IMAGE)}
          />
        </Link>
      </div>
    </section>
  );
};

export default DealCountdown;
