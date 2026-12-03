import Menu from '@/components/shared/header/menu';
import MainNav from './main-nav';
import AdminSearch from '@/components/admin/admin-search';
import DashboardBar from '@/components/shared/dashboard-bar';
import { requireAdmin } from '@/lib/auth-guard';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdmin();

  return (
    <div className='flex min-h-screen flex-col'>
      <DashboardBar
        label='Admin'
        nav={<MainNav />}
        actions={
          <>
            <AdminSearch />
            <Menu />
          </>
        }
      />
      <main className='mx-auto w-full max-w-7xl flex-1 space-y-6 px-5 py-10 md:px-10'>
        {children}
      </main>
    </div>
  );
}
