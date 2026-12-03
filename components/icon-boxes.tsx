import { Coffee, Headset, Truck, WalletCards } from 'lucide-react';

const PROMISES = [
  {
    icon: Truck,
    title: 'Free shipping',
    text: 'On orders above $100',
  },
  {
    icon: Coffee,
    title: 'Money back guarantee',
    text: 'Within 30 days of purchase',
  },
  {
    icon: WalletCards,
    title: 'Flexible payment',
    text: 'Card, PayPal or cash on delivery',
  },
  {
    icon: Headset,
    title: 'Support every day',
    text: 'A brewing question? Just ask',
  },
];

const IconBoxes = () => {
  return (
    <ul className='grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4'>
      {PROMISES.map(({ icon: Icon, title, text }) => (
        <li
          key={title}
          className='group flex items-start gap-4 bg-background p-6'
        >
          <span className='flex size-11 shrink-0 items-center justify-center rounded-full bg-milk text-espresso transition-transform duration-300 group-hover:-rotate-6'>
            <Icon className='size-5' strokeWidth={1.6} />
          </span>
          <div className='flex flex-col gap-1'>
            <h3 className='font-sans text-base font-medium tracking-normal'>{title}</h3>
            <p className='text-sm text-muted-foreground'>{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default IconBoxes;
