import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { getProductBySlug } from '@/lib/actions/product.actions';
import { notFound } from 'next/navigation';
import ProductPrice from '@/components/shared/product/product-price';
import ProductImages from '@/components/shared/product/product-images';
import AddToCart from '@/components/shared/product/add-to-cart';
import { getMyCart } from '@/lib/actions/cart.actions';
import ReviewList from './review-list';
import { auth } from '@/auth';
import Rating from '@/components/shared/product/rating';
import { blurProps } from '@/lib/image-placeholders';

const ProductDetailsPage = async (props: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await props.params;

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const session = await auth();
  const userId = session?.user?.id;

  const cart = await getMyCart();

  const inStock = product.stock > 0;
  const price = Number(product.price);
  const fullPrice = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const details = [
    { label: 'Origin', value: product.origin },
    { label: 'Process', value: product.process },
  ].filter((detail) => detail.value);

  return (
    <>
      <section className='grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16'>
        {/* Images */}
        <div className='animate-rise'>
          <ProductImages
            alt={product.name}
            images={product.images.map((src) => ({
              src,
              blurDataURL: blurProps(src).blurDataURL,
            }))}
          />
        </div>

        {/* Details and buying */}
        <div className='flex animate-rise flex-col gap-8 [animation-delay:120ms]'>
          <div className='flex flex-col gap-4'>
            <Link
              href={`/search?category=${encodeURIComponent(product.category)}`}
              className='self-start text-sm uppercase tracking-[0.16em] text-muted-foreground link-draw'
            >
              {product.category}
            </Link>
            <h1 className='text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.98]'>
              {product.name}
            </h1>
            <a href='#reviews' className='flex items-center gap-3 self-start text-sm'>
              <Rating value={Number(product.rating)} />
              <span className='link-draw text-muted-foreground'>
                {product.numReviews} reviews
              </span>
            </a>
          </div>

          {product.tastingNotes.length > 0 && (
            <ul className='flex flex-wrap gap-2' aria-label='Tasting notes'>
              {product.tastingNotes.map((note) => (
                <li
                  key={note}
                  className='rounded-full border border-border px-4 py-1.5 text-sm'
                >
                  {note}
                </li>
              ))}
            </ul>
          )}

          <p className='max-w-xl text-lg leading-relaxed text-muted-foreground'>
            {product.description}
          </p>

          {details.length > 0 && (
            <dl className='grid max-w-xl grid-cols-2 gap-4 border-y border-border py-5'>
              {details.map((detail) => (
                <div key={detail.label} className='flex flex-col gap-1'>
                  <dt className='text-xs uppercase tracking-[0.16em] text-muted-foreground'>
                    {detail.label}
                  </dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className='flex max-w-xl flex-col gap-5 rounded-xl bg-card p-6 ring-1 ring-border'>
            <div className='flex items-center justify-between gap-4'>
              <div className='flex items-baseline gap-3'>
                <ProductPrice value={price} className='text-3xl font-medium' />
                {fullPrice && fullPrice > price && (
                  <s className='text-muted-foreground'>${fullPrice.toFixed(2)}</s>
                )}
              </div>
              {inStock ? (
                <Badge variant='secondary' className='gap-1.5 px-3 py-1 font-medium'>
                  <span className='size-1.5 rounded-full bg-cocoa' aria-hidden='true' />
                  In stock
                </Badge>
              ) : (
                <Badge variant='destructive' className='px-3 py-1'>
                  Out of stock
                </Badge>
              )}
            </div>
            {inStock && (
              <AddToCart
                cart={cart}
                item={{
                  productId: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                  qty: 1,
                  image: product.images![0],
                }}
              />
            )}
          </div>
        </div>
      </section>

      <section id='reviews' className='mt-24 scroll-mt-28 border-t border-border pt-16'>
        <h2 className='h2-bold mb-8'>Customer reviews</h2>
        <ReviewList
          userId={userId || ''}
          productId={product.id}
          productSlug={product.slug}
        />
      </section>
    </>
  );
};

export default ProductDetailsPage;
