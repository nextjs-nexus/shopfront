import Menu from '@/components/shared/header/menu';
import MainNav from './main-nav';
import DashboardBar from '@/components/shared/dashboard-bar';

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='flex min-h-screen flex-col'>
      <DashboardBar label='Your account' nav={<MainNav />} actions={<Menu />} />
      <main className='mx-auto w-full max-w-7xl flex-1 space-y-6 px-5 py-10 md:px-10'>
        {children}
      </main>
    </div>
  );
}
