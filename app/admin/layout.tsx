import Menu from '@/components/shared/header/menu';
import MainNav from './main-nav';
import AdminSearch from '@/components/admin/admin-search';
import DashboardBar from '@/components/shared/dashboard-bar';
import { isReadOnlyAdmin, requireAdmin } from '@/lib/auth-guard';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAdmin();
  const readOnly = isReadOnlyAdmin(session?.user?.email);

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
        {readOnly && (
          <p
            role='status'
            className='rounded-lg bg-latte/40 px-4 py-3 text-sm ring-1 ring-border'
          >
            <strong className='font-medium'>Read-only demo.</strong> Look
            around the whole admin area: adding, editing and deleting are
            turned off for this account.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
