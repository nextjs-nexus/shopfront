import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CartButton = ({ itemCount }: { itemCount: number }) => {
  return (
    <Button asChild variant='ghost'>
      <Link
        href='/cart'
        aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart, empty'}
      >
        <ShoppingCart /> Cart
        {itemCount > 0 && (
          <span className='ml-1 inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground'>
            {itemCount > 99 ? '99+' : itemCount}
          </span>
        )}
      </Link>
    </Button>
  );
};

export default CartButton;
