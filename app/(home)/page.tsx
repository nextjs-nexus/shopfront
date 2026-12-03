import {
  getAllCategories,
  getFeaturedProducts,
  getLatestProducts,
  getProductBySlug,
  getTopProductPerCategory,
} from '@/lib/actions/product.actions';
import Hero from '@/components/home/hero';
import SectionHeading from '@/components/home/section-heading';
import FeaturedBanners from '@/components/home/featured-banners';
import OriginStory from '@/components/home/origin-story';
import ProductCard from '@/components/shared/product/product-card';
import DealCountdown from '@/components/deal-countdown';
import IconBoxes from '@/components/icon-boxes';

// The product promoted in the "Deal of the Month" section
const DEAL_PRODUCT_SLUG = 'e64-flat-burr-grinder';

const COFFEE_CATEGORIES = ['Single Origin Coffee', 'Blends & Espresso'];
const GEAR_CATEGORIES = ['Brewers', 'Grinders', 'Kettles & Scales', 'Accessories'];

const Homepage = async () => {
  const [categories, latestProducts, featuredProducts, gearProducts, dealProduct] =
    await Promise.all([
      getAllCategories(),
      getLatestProducts(),
      getFeaturedProducts(),
      getTopProductPerCategory(GEAR_CATEGORIES),
      getProductBySlug(DEAL_PRODUCT_SLUG),
    ]);

  const coffeeCount = categories
    .filter((x) => COFFEE_CATEGORIES.includes(x.category))
    .reduce((total, x) => total + x._count, 0);
  const totalCount = categories.reduce((total, x) => total + x._count, 0);

  return (
    <>
      <Hero coffeeCount={coffeeCount} gearCount={totalCount - coffeeCount} />

      <section className='mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32'>
        <SectionHeading href='/search?sort=newest' linkLabel='All new arrivals'>
          New on the <i>shelf</i>
        </SectionHeading>
        <div className='grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4'>
          {latestProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className='mx-auto max-w-7xl px-5 pb-24 md:px-10 md:pb-32'>
          <SectionHeading>
            Featured <i>this season</i>
          </SectionHeading>
          <FeaturedBanners products={featuredProducts} />
        </section>
      )}

      <OriginStory />

      {dealProduct && <DealCountdown product={dealProduct} />}

      <section className='mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32'>
        <SectionHeading href='/search?category=Brewers' linkLabel='All brewing gear'>
          Brew it <i>well</i>
        </SectionHeading>
        <div className='grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4'>
          {gearProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
        <div className='mt-24'>
          <IconBoxes />
        </div>
      </section>
    </>
  );
};

export default Homepage;
