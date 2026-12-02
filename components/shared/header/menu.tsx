import ModeToggle from './mode-toggle';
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
    <div className='flex justify-end gap-3'>
      <nav className='hidden md:flex w-full max-w-xs gap-1'>
        <ModeToggle />
        <CartButton itemCount={itemCount} />
        <UserButton />
      </nav>
      <nav className='md:hidden'>
        <Sheet>
          <SheetTrigger
            className='relative align-middle'
            aria-label={
              itemCount > 0
                ? `Open menu, ${itemCount} items in cart`
                : 'Open menu'
            }
          >
            <EllipsisVertical />
            {itemCount > 0 && (
              <span className='absolute -top-2 -right-2 inline-flex min-w-4 h-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground'>
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </SheetTrigger>
          <SheetContent className='flex flex-col items-start'>
            <SheetTitle>Menu</SheetTitle>
            <ModeToggle />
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
