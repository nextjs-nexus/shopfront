import Link from 'next/link';
import Image from 'next/image';
import ProductPrice from './product-price';
import { Product } from '@/types';
import Rating from './rating';
import { blurProps } from '@/lib/image-placeholders';
import { cn } from '@/lib/utils';

// Coffees carry tasting notes; gear shows its category instead
type CardProduct = Product & {
  tastingNotes?: string[];
  compareAtPrice?: string | null;
};

const ProductCard = ({
  product,
  className,
}: {
  product: CardProduct;
  className?: string;
}) => {
  const href = `/product/${product.slug}`;
  const subtitle =
    product.tastingNotes && product.tastingNotes.length > 0
      ? product.tastingNotes.join(' · ')
      : product.category;
  const onSale =
    product.compareAtPrice &&
    Number(product.compareAtPrice) > Number(product.price);

  return (
    <article className={cn('card-lift group relative flex flex-col gap-4', className)}>
      <div className='relative overflow-hidden rounded-lg bg-milk'>
        <Image
          src={product.images[0]}
          alt={product.name}
          width={600}
          height={600}
          sizes='(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
          className='card-zoom aspect-square w-full object-cover'
          {...blurProps(product.images[0])}
        />
        {onSale && (
          <span className='absolute left-3 top-3 rounded-full bg-espresso px-3 py-1 text-xs font-medium text-foam'>
            On sale
          </span>
        )}
      </div>
      <div className='flex flex-col gap-1.5'>
        <h3 className='font-sans text-xl font-medium leading-snug tracking-normal'>
          {/* The stretched link makes the whole card clickable */}
          <Link href={href} className='after:absolute after:inset-0'>
            {product.name}
          </Link>
        </h3>
        <p className='text-sm text-muted-foreground'>{subtitle}</p>
        <div className='mt-1 flex items-center justify-between gap-3'>
          {product.stock > 0 ? (
            <div className='flex items-baseline gap-2'>
              <ProductPrice value={Number(product.price)} className='text-lg font-medium' />
              {onSale && (
                <s className='text-sm text-muted-foreground'>
                  ${Number(product.compareAtPrice).toFixed(2)}
                </s>
              )}
            </div>
          ) : (
            <p className='text-sm font-medium text-destructive'>Out of stock</p>
          )}
          <Rating value={Number(product.rating)} size='sm' />
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
