import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CartButton = ({ itemCount }: { itemCount: number }) => {
  return (
    <Button asChild variant='ghost'>
      <Link
        href='/cart'
        aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart, empty'}
      >
        <ShoppingBag /> Cart
        {itemCount > 0 && (
          // Keyed on the count so the badge pops each time it changes
          <span
            key={itemCount}
            className='ml-0.5 inline-flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-caramel px-1.5 text-xs font-bold text-bean'
          >
            {itemCount > 99 ? '99+' : itemCount}
          </span>
        )}
      </Link>
    </Button>
  );
};

export default CartButton;
