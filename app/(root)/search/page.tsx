import ProductCard from '@/components/shared/product/product-card';
import { Button } from '@/components/ui/button';
import {
  getAllProducts,
  getAllCategories,
} from '@/lib/actions/product.actions';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import Pagination from '@/components/shared/pagination';

const prices = [
  {
    name: '$1 to $50',
    value: '1-50',
  },
  {
    name: '$51 to $100',
    value: '51-100',
  },
  {
    name: '$101 to $200',
    value: '101-200',
  },
  {
    name: '$201 to $500',
    value: '201-500',
  },
  {
    name: '$501 to $1000',
    value: '501-1000',
  },
];

const ratings = [4, 3, 2, 1];

const sortOrders = ['newest', 'lowest', 'highest', 'rating'];

export async function generateMetadata(props: {
  searchParams: Promise<{
    q: string;
    category: string;
    price: string;
    rating: string;
  }>;
}) {
  const {
    q = 'all',
    category = 'all',
    price = 'all',
    rating = 'all',
  } = await props.searchParams;

  const isQuerySet = q && q !== 'all' && q.trim() !== '';
  const isCategorySet =
    category && category !== 'all' && category.trim() !== '';
  const isPriceSet = price && price !== 'all' && price.trim() !== '';
  const isRatingSet = rating && rating !== 'all' && rating.trim() !== '';

  if (isQuerySet || isCategorySet || isPriceSet || isRatingSet) {
    return {
      title: `
      Search ${isQuerySet ? q : ''} 
      ${isCategorySet ? `: Category ${category}` : ''}
      ${isPriceSet ? `: Price ${price}` : ''}
      ${isRatingSet ? `: Rating ${rating}` : ''}`,
    };
  } else {
    return {
      title: 'Search Products',
    };
  }
}

const SearchPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    rating?: string;
    sort?: string;
    page?: string;
  }>;
}) => {
  const {
    q = 'all',
    category = 'all',
    price = 'all',
    rating = 'all',
    sort = 'newest',
    page = '1',
  } = await props.searchParams;

  // Construct filter url
  const getFilterUrl = ({
    c,
    p,
    s,
    r,
    pg,
  }: {
    c?: string;
    p?: string;
    s?: string;
    r?: string;
    pg?: string;
  }) => {
    const params = { q, category, price, rating, sort, page };

    if (c) params.category = c;
    if (p) params.price = p;
    if (s) params.sort = s;
    if (r) params.rating = r;
    if (pg) params.page = pg;

    return `/search?${new URLSearchParams(params).toString()}`;
  };

  const products = await getAllProducts({
    query: q,
    category,
    price,
    rating,
    sort,
    page: Number(page),
  });

  const categories = await getAllCategories();

  const hasQuery = q !== 'all' && q !== '';
  const hasCategory = category !== 'all' && category !== '';
  const isFiltered =
    hasQuery || hasCategory || rating !== 'all' || price !== 'all';
  const heading = hasCategory ? category : hasQuery ? `“${q}”` : 'All products';

  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col gap-3 border-b border-border pb-8'>
        <p className='text-sm uppercase tracking-[0.18em] text-muted-foreground'>
          {hasQuery && hasCategory ? `Results for “${q}” in` : 'Shop'}
        </p>
        <h1 className='h1-bold'>{heading}</h1>
        <p className='text-muted-foreground'>
          {products.data.length === 0
            ? 'Nothing matches these filters yet.'
            : `${products.totalPages > 1 ? 'Page ' + page + ' of ' + products.totalPages + ' · ' : ''}${products.data.length} shown`}
        </p>
      </div>

      <div className='grid gap-10 md:grid-cols-[220px_1fr] lg:gap-14'>
        <aside className='flex flex-col gap-8' aria-label='Filters'>
          <FilterGroup title='Department'>
            <FilterLink href={getFilterUrl({ c: 'all' })} active={!hasCategory}>
              Any
            </FilterLink>
            {categories.map((x) => (
              <FilterLink
                key={x.category}
                href={getFilterUrl({ c: x.category })}
                active={category === x.category}
              >
                {x.category}
              </FilterLink>
            ))}
          </FilterGroup>
          <FilterGroup title='Price'>
            <FilterLink href={getFilterUrl({ p: 'all' })} active={price === 'all'}>
              Any
            </FilterLink>
            {prices.map((p) => (
              <FilterLink
                key={p.value}
                href={getFilterUrl({ p: p.value })}
                active={price === p.value}
              >
                {p.name}
              </FilterLink>
            ))}
          </FilterGroup>
          <FilterGroup title='Customer ratings'>
            <FilterLink href={getFilterUrl({ r: 'all' })} active={rating === 'all'}>
              Any
            </FilterLink>
            {ratings.map((r) => (
              <FilterLink
                key={r}
                href={getFilterUrl({ r: `${r}` })}
                active={rating === r.toString()}
              >
                {`${r} stars & up`}
              </FilterLink>
            ))}
          </FilterGroup>
        </aside>

        <div className='flex flex-col gap-8'>
          <div className='flex flex-col justify-between gap-4 md:flex-row md:items-center'>
            <div className='flex flex-wrap items-center gap-2 text-sm'>
              {hasQuery && <Chip>Query: {q}</Chip>}
              {hasCategory && <Chip>{category}</Chip>}
              {price !== 'all' && <Chip>Price: ${price}</Chip>}
              {rating !== 'all' && <Chip>{rating} stars & up</Chip>}
              {isFiltered && (
                <Button variant='link' asChild>
                  <Link href='/search'>Clear filters</Link>
                </Button>
              )}
            </div>
            <div className='flex flex-wrap items-center gap-1 text-sm'>
              <span className='mr-2 text-muted-foreground'>Sort by</span>
              {sortOrders.map((s) => (
                <Link
                  key={s}
                  href={getFilterUrl({ s })}
                  aria-current={sort == s ? 'true' : undefined}
                  className={cn(
                    'rounded-full px-3 py-1.5 capitalize transition-colors duration-200',
                    sort == s
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-accent'
                  )}
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
          {products.data.length === 0 ? (
            <div className='rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground'>
              No products found.{' '}
              <Link href='/search' className='link-draw text-foreground'>
                See everything
              </Link>
            </div>
          ) : (
            <div className='grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3'>
              {products.data.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          {products.totalPages > 1 && (
            <Pagination page={page} totalPages={products.totalPages} />
          )}
        </div>
      </div>
    </div>
  );
};

const FilterGroup = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className='flex flex-col gap-3'>
    <h2 className='font-sans text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground'>
      {title}
    </h2>
    <ul className='flex flex-wrap gap-1.5 md:flex-col md:items-start md:gap-0.5'>
      {children}
    </ul>
  </div>
);

const FilterLink = ({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) => (
  <li>
    <Link
      href={href}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'inline-block rounded-full px-3 py-1.5 text-sm transition-[background-color,color,padding] duration-200',
        active
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-accent md:hover:pl-4'
      )}
    >
      {children}
    </Link>
  </li>
);

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className='rounded-full bg-secondary px-3 py-1.5'>{children}</span>
);

export default SearchPage;
