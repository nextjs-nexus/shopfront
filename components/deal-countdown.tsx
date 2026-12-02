import Link from 'next/link';
import Image from 'next/image';
import { Button } from './ui/button';
import CountdownTimer from './countdown-timer';
import { formatCurrency } from '@/lib/utils';

type DealProduct = {
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string | null;
};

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
    <section className='my-20 grid grid-cols-1 items-center gap-10 md:grid-cols-2'>
      <div className='flex flex-col gap-5'>
        <div className='flex flex-col gap-2'>
          <p className='text-sm font-medium uppercase tracking-wider text-muted-foreground'>
            Deal of the Month
          </p>
          <h3 className='text-3xl font-bold'>
            <Link href={href} className='hover:underline'>
              {product.name}
            </Link>
          </h3>
        </div>

        <p className='flex items-baseline gap-3'>
          <span className='text-2xl font-bold'>
            {formatCurrency(product.price)}
          </span>
          {fullPrice && percentOff && (
            <>
              <s className='text-muted-foreground'>
                {formatCurrency(fullPrice)}
              </s>
              <span className='rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground'>
                Save {percentOff}%
              </span>
            </>
          )}
        </p>

        <p className='text-muted-foreground'>
          Café-grade grinding for your counter. 64 mm flat steel burrs give an
          even grind from espresso to filter, stepless adjustment lets you
          dial in every bean, and single dosing leaves next to nothing behind.
          {percentOff
            ? ` ${percentOff}% off until the end of the month.`
            : ' Featured until the end of the month.'}
        </p>

        <CountdownTimer />

        <div>
          <Button asChild size='lg'>
            <Link href={href}>Shop the E64</Link>
          </Button>
        </div>
      </div>

      <div className='flex justify-center'>
        <Link href={href}>
          <Image
            src='/images/promo.jpg'
            alt='E64 Flat Burr Grinder on a kitchen counter with a glass of espresso'
            width={600}
            height={400}
            sizes='(min-width: 768px) 50vw, 100vw'
            className='h-auto w-full rounded-lg'
          />
        </Link>
      </div>
    </section>
  );
};

export default DealCountdown;
