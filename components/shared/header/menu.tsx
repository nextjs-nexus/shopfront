import { EllipsisVertical } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import UserButton from './user-button';
import CartButton from './cart-button';
import { getMyCart } from '@/lib/actions/cart.actions';

const Menu = async () => {
  // Read the cart once and share the count with both menus
  const cart = await getMyCart();

  const itemCount = cart
    ? cart.items.reduce((total, item) => total + item.qty, 0)
    : 0;

  return (
    <div className='flex items-center justify-end gap-3'>
      <nav className='hidden md:flex items-center gap-1'>
        <CartButton itemCount={itemCount} />
        <UserButton />
      </nav>
      <nav className='md:hidden'>
        <Sheet>
          <SheetTrigger
            className='relative flex h-10 w-10 items-center justify-center rounded-full align-middle transition-colors hover:bg-accent'
            aria-label={
              itemCount > 0
                ? `Open menu, ${itemCount} items in cart`
                : 'Open menu'
            }
          >
            <EllipsisVertical />
            {itemCount > 0 && (
              <span className='absolute -top-0.5 -right-0.5 inline-flex min-w-4 h-4 items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-bold leading-none text-bean'>
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </SheetTrigger>
          <SheetContent className='flex flex-col items-start gap-4 bg-background'>
            <SheetTitle className='font-heading text-3xl font-medium'>Menu</SheetTitle>
            <CartButton itemCount={itemCount} />
            <UserButton />
            <SheetDescription></SheetDescription>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
};

export default Menu;
