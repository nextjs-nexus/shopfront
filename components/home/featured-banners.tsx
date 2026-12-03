import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { blurProps } from '@/lib/image-placeholders';
import { cn } from '@/lib/utils';

// Products the admin marks as featured, shown with their banner photograph.
// The newest one runs full width; the rest share a row. Banners carry their
// own words, so they keep their full 21:9 shape and are never cropped. The
// name pill sits on the photo only where the banner is tall enough to clear
// those words; on smaller screens it drops below the photo.
const FeaturedBanners = ({ products }: { products: Product[] }) => {
  const withBanner = products.filter((product) => product.banner);

  if (withBanner.length === 0) {
    return null;
  }

  return (
    <div className='grid gap-6 md:grid-cols-2'>
      {withBanner.map((product, index) => (
        <Link
          key={product.id}
          href={`/product/${product.slug}`}
          className={cn(
            'card-lift group relative block overflow-hidden rounded-lg bg-milk',
            index === 0 && 'md:col-span-2'
          )}
        >
          <Image
            src={product.banner!}
            alt={product.name}
            width={1920}
            height={823}
            sizes={index === 0 ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 768px) 50vw, 100vw'}
            className='card-zoom aspect-1920/823 w-full object-cover'
            {...blurProps(product.banner!)}
          />
          <span
            className={cn(
              'm-3 inline-flex items-center gap-3 rounded-full bg-foam/95 py-2.5 pr-4 pl-5 text-espresso shadow-sm',
              index === 0
                ? 'md:absolute md:bottom-6 md:left-6 md:m-0'
                : 'xl:absolute xl:bottom-6 xl:left-6 xl:m-0'
            )}
          >
            <span className='text-lg font-medium md:text-xl'>{product.name}</span>
            <ArrowRight className='size-4 transition-transform duration-300 group-hover:translate-x-1' />
          </span>
        </Link>
      ))}
    </div>
  );
};

export default FeaturedBanners;
