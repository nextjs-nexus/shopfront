import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

// A section's h2 with an optional "see all" link on the same line
const SectionHeading = ({
  children,
  href,
  linkLabel,
}: {
  children: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) => {
  return (
    <div className='mb-12 flex flex-wrap items-end justify-between gap-6'>
      <h2 className='text-[clamp(2.5rem,4.5vw,3.75rem)] leading-none'>
        {children}
      </h2>
      {href && linkLabel && (
        <Link
          href={href}
          className='group flex items-center gap-2 py-2 font-medium'
        >
          <span className='link-draw'>{linkLabel}</span>
          <ArrowRight className='size-4 transition-transform duration-300 group-hover:translate-x-1' />
        </Link>
      )}
    </div>
  );
};

export default SectionHeading;
