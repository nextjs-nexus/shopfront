import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { APP_NAME, DEMO_ADMIN, DEMO_CUSTOMER } from '@/lib/constants';
import CredentialsSignInForm from './credentials-signin-form';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Sign In',
};

const SignInPage = async (props: {
  searchParams: Promise<{
    callbackUrl: string;
  }>;
}) => {
  const { callbackUrl } = await props.searchParams;

  const session = await auth();

  if (session) {
    return redirect(callbackUrl || '/');
  }

  return (
    <div className='w-full max-w-md mx-auto'>
      <Card>
        <CardHeader className='space-y-4'>
          <Link href='/' className='flex-center'>
            <Image
              src='/images/logo.svg'
              width={100}
              height={100}
              alt={`${APP_NAME} logo`}
              priority={true}
            />
          </Link>
          <CardTitle className='text-center'>Sign In</CardTitle>
          <CardDescription className='text-center'>
            Sign in to your account
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <CredentialsSignInForm />
        </CardContent>
      </Card>

      {/* Shared demo accounts, so visitors can try the store without signing up */}
      <section
        aria-labelledby='demo-accounts'
        className='mt-6 rounded-xl bg-card p-5 text-sm ring-1 ring-border'
      >
        <h2
          id='demo-accounts'
          className='font-sans text-base font-medium tracking-normal'
        >
          Try the demo accounts
        </h2>
        <dl className='mt-3 space-y-3'>
          <div>
            <dt className='font-medium'>Customer (filled in above)</dt>
            <dd className='text-muted-foreground'>
              {DEMO_CUSTOMER.email} · {DEMO_CUSTOMER.password}
              <br />
              Shop, check out and pay. Payments run in test mode, so no real
              money is charged.
            </dd>
          </div>
          <div>
            <dt className='font-medium'>Admin (read-only)</dt>
            <dd className='text-muted-foreground'>
              {DEMO_ADMIN.email} · {DEMO_ADMIN.password}
              <br />
              See the dashboard, orders, products and users. Adding, editing
              and deleting are turned off, and real customers&apos; details are
              hidden.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
};

export default SignInPage;
