'use client';
import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export type GalleryImage = {
  src: string;
  // Set when a blurred preview exists for the image
  blurDataURL?: string;
};

const ProductImages = ({
  images,
  alt,
}: {
  images: GalleryImage[];
  alt: string;
}) => {
  const [current, setCurrent] = useState(0);
  const image = images[current];

  return (
    <div className='space-y-4'>
      <div className='overflow-hidden rounded-xl bg-milk'>
        <Image
          key={image.src}
          src={image.src}
          alt={alt}
          width={1000}
          height={1000}
          preload={current === 0}
          placeholder={image.blurDataURL ? 'blur' : 'empty'}
          blurDataURL={image.blurDataURL}
          sizes='(min-width: 1024px) 55vw, 100vw'
          className='aspect-square min-h-[300px] w-full animate-in fade-in object-cover object-center duration-500'
        />
      </div>
      <div className='flex flex-wrap gap-3'>
        {images.map((image, index) => (
          <button
            type='button'
            key={image.src}
            onClick={() => setCurrent(index)}
            aria-label={`Show photo ${index + 1}`}
            aria-pressed={current === index}
            className={cn(
              'overflow-hidden rounded-lg bg-milk ring-2 ring-offset-2 ring-offset-background transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5',
              current === index ? 'ring-cocoa' : 'ring-transparent hover:ring-latte'
            )}
          >
            <Image
              src={image.src}
              alt={`${alt}, photo ${index + 1}`}
              width={100}
              height={100}
              placeholder={image.blurDataURL ? 'blur' : 'empty'}
              blurDataURL={image.blurDataURL}
              className='size-20 object-cover'
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductImages;
