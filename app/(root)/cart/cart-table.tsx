'use client';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import {
  addItemToCart,
  deleteItemFromCart,
  removeItemFromCart,
} from '@/lib/actions/cart.actions';
import { ArrowRight, Loader, Minus, Plus, Trash2 } from 'lucide-react';
import { Cart, CartItem } from '@/types';
import Link from 'next/link';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

// NOTE: The code here has changed from the original course code so that the
// Buttons no longer share the same state and show the loader independently from
// other items in the cart
function AddButton({ item }: { item: CartItem }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      disabled={isPending}
      variant='outline'
      size='icon'
      aria-label={`Add one ${item.name}`}
      type='button'
      onClick={() =>
        startTransition(async () => {
          const res = await addItemToCart(item);

          if (!res.success) {
            toast({
              variant: 'destructive',
              description: res.message,
            });
          }
        })
      }
    >
      {isPending ? (
        <Loader className='w-4 h-4 animate-spin' />
      ) : (
        <Plus className='w-4 h-4' />
      )}
    </Button>
  );
}

function RemoveButton({ item }: { item: CartItem }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      disabled={isPending}
      variant='outline'
      size='icon'
      aria-label={`Remove one ${item.name}`}
      type='button'
      onClick={() =>
        startTransition(async () => {
          const res = await removeItemFromCart(item.productId);

          if (!res.success) {
            toast({
              variant: 'destructive',
              description: res.message,
            });
          }
        })
      }
    >
      {isPending ? (
        <Loader className='w-4 h-4 animate-spin' />
      ) : (
        <Minus className='w-4 h-4' />
      )}
    </Button>
  );
}

function DeleteButton({ item }: { item: CartItem }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      disabled={isPending}
      variant='ghost'
      size='icon'
      type='button'
      aria-label={`Remove ${item.name} from cart`}
      title='Remove from cart'
      className='text-muted-foreground hover:text-destructive'
      onClick={() =>
        startTransition(async () => {
          const res = await deleteItemFromCart(item.productId);

          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          });
        })
      }
    >
      {isPending ? (
        <Loader className='w-4 h-4 animate-spin' />
      ) : (
        <Trash2 className='w-4 h-4' />
      )}
    </Button>
  );
}

const CartTable = ({ cart }: { cart?: Cart }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <h1 className='h1-bold mb-10'>
        Your <i>cart</i>
      </h1>
      {!cart || cart.items.length === 0 ? (
        <div className='flex flex-col items-start gap-6 rounded-xl border border-dashed border-border p-10'>
          <p className='text-lg text-muted-foreground'>
            Your cart is empty. This week&rsquo;s roast is waiting.
          </p>
          <Button asChild>
            <Link href='/search?category=Single Origin Coffee'>Shop coffee</Link>
          </Button>
        </div>
      ) : (
        <div className='grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-12'>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className='text-center'>Quantity</TableHead>
                  <TableHead className='text-right'>Price</TableHead>
                  <TableHead className='w-12'>
                    <span className='sr-only'>Remove</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cart.items.map((item) => (
                  <TableRow key={item.slug}>
                    <TableCell>
                      <Link
                        href={`/product/${item.slug}`}
                        className='group flex items-center gap-4'
                      >
                        <span className='overflow-hidden rounded-lg bg-milk'>
                          <Image
                            src={item.image}
                            alt=''
                            width={72}
                            height={72}
                            className='size-18 object-cover transition-transform duration-500 group-hover:scale-105'
                          />
                        </span>
                        <span className='font-heading text-xl font-medium link-draw'>{item.name}</span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className='flex-center gap-2'>
                        <RemoveButton item={item} />
                        <span key={item.qty} className='min-w-6 animate-pop text-center tabular-nums'>
                          {item.qty}
                        </span>
                        <AddButton item={item} />
                      </div>
                    </TableCell>
                    <TableCell className='text-right tabular-nums'>${item.price}</TableCell>

                    <TableCell className='text-right'>
                      <DeleteButton item={item} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Card className='h-fit lg:sticky lg:top-28'>
            <CardContent className='flex flex-col gap-6'>
              <div className='flex items-baseline justify-between gap-4'>
                <span className='text-muted-foreground'>
                  Subtotal ({cart.items.reduce((a, c) => a + c.qty, 0)} items)
                </span>
                <span className='font-heading font-medium text-3xl'>
                  {formatCurrency(cart.itemsPrice)}
                </span>
              </div>
              <Button
                size='lg'
                className='w-full'
                disabled={isPending}
                onClick={() =>
                  startTransition(() => router.push('/shipping-address'))
                }
              >
                {isPending ? (
                  <Loader className='w-4 h-4 animate-spin' />
                ) : (
                  <ArrowRight className='w-4 h-4' />
                )}{' '}
                Proceed to checkout
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};

export default CartTable;
