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
      <Image
        key={image.src}
        src={image.src}
        alt={alt}
        width={1000}
        height={1000}
        preload={current === 0}
        placeholder={image.blurDataURL ? 'blur' : 'empty'}
        blurDataURL={image.blurDataURL}
        className='min-h-[300px] object-cover object-center'
      />
      <div className='flex'>
        {images.map((image, index) => (
          <div
            key={image.src}
            onClick={() => setCurrent(index)}
            className={cn(
              'border mr-2 cursor-pointer hover:border-orange-600',
              current === index && 'border-orange-500'
            )}
          >
            <Image
              src={image.src}
              alt={`${alt}, photo ${index + 1}`}
              width={100}
              height={100}
              placeholder={image.blurDataURL ? 'blur' : 'empty'}
              blurDataURL={image.blurDataURL}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductImages;
