import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { getAllCategories } from '@/lib/actions/product.actions';
import { ArrowRight, MenuIcon } from 'lucide-react';
import Link from 'next/link';

const CategoryDrawer = async () => {
  const categories = await getAllCategories();

  return (
    <Drawer direction='left'>
      <DrawerTrigger asChild>
        <Button variant='ghost' size='icon' aria-label='Browse categories'>
          <MenuIcon />
        </Button>
      </DrawerTrigger>
      <DrawerContent className='h-full max-w-sm rounded-none border-0'>
        <DrawerHeader className='px-6'>
          <DrawerTitle className='font-heading text-3xl font-medium'>
            Shop by <i>shelf</i>
          </DrawerTitle>
          <ul className='mt-6 border-t border-border'>
            {categories.map((x) => (
              <li key={x.category} className='border-b border-border'>
                <DrawerClose asChild>
                  <Link
                    href={`/search?category=${encodeURIComponent(x.category)}`}
                    className='group flex items-center justify-between gap-4 py-4 transition-[padding] duration-300 hover:pl-2'
                  >
                    <span className='font-heading text-xl font-medium'>{x.category}</span>
                    <span className='flex items-center gap-3 text-sm text-muted-foreground'>
                      {x._count}
                      <ArrowRight className='size-4 -translate-x-1 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100' />
                    </span>
                  </Link>
                </DrawerClose>
              </li>
            ))}
          </ul>
          <DrawerClose asChild>
            <Link
              href='/search'
              className='mt-6 self-start text-sm font-medium link-draw'
            >
              See everything
            </Link>
          </DrawerClose>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  );
};

export default CategoryDrawer;
