import React from 'react';
import { cn } from '@/lib/utils';

const CheckoutSteps = ({ current = 0 }) => {
  return (
    <ol className='mb-12 flex flex-col items-center gap-2 md:flex-row md:justify-between'>
      {['User Login', 'Shipping Address', 'Payment Method', 'Place Order'].map(
        (step, index) => (
          <React.Fragment key={step}>
            <li
              aria-current={index === current ? 'step' : undefined}
              className={cn(
                'flex w-56 items-center justify-center gap-2 rounded-full px-4 py-2 text-center text-sm transition-colors',
                index === current && 'bg-primary text-primary-foreground',
                index < current && 'text-foreground',
                index > current && 'text-muted-foreground'
              )}
            >
              <span className='font-heading font-medium text-base italic'>0{index + 1}</span>
              {step}
            </li>
            {step !== 'Place Order' && (
              <li aria-hidden='true' className='hidden h-px flex-1 bg-border md:block' />
            )}
          </React.Fragment>
        )
      )}
    </ol>
  );
};

export default CheckoutSteps;
