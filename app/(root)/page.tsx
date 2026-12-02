import ProductList from '@/components/shared/product/product-list';
import {
  getLatestProducts,
  getFeaturedProducts,
  getProductBySlug,
} from '@/lib/actions/product.actions';
import ProductCarousel from '@/components/shared/product/product-carousel';
import ViewAllProductsButton from '@/components/view-all-products-button';
import IconBoxes from '@/components/icon-boxes';
import DealCountdown from '@/components/deal-countdown';

// The product promoted in the "Deal of the Month" section
const DEAL_PRODUCT_SLUG = 'e64-flat-burr-grinder';

const Homepage = async () => {
  const [latestProducts, featuredProducts, dealProduct] = await Promise.all([
    getLatestProducts(),
    getFeaturedProducts(),
    getProductBySlug(DEAL_PRODUCT_SLUG),
  ]);

  return (
    <>
      {featuredProducts.length > 0 && (
        <ProductCarousel data={featuredProducts} />
      )}
      <ProductList data={latestProducts} title='Newest Arrivals' limit={4} />
      <ViewAllProductsButton />
      {dealProduct && <DealCountdown product={dealProduct} />}
      <IconBoxes />
    </>
  );
};

export default Homepage;
