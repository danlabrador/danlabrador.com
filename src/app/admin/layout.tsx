import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/access";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";
import { Toaster } from "@/components/ui/sonner";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Not signed in, or signed in as a training viewer: no admin chrome.
  // (Every admin page also calls requireAdmin(), which redirects viewers.)
  if (!session?.user || !isAdminEmail(session.user.email)) {
    return <div className="flex min-h-screen flex-col">{children}</div>;
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-border/60 md:block">
        <AdminSidebar />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar user={session.user} />
        <main className="min-w-0 flex-1 p-6 lg:p-10">{children}</main>
      </div>
      <Toaster position="top-center" />
    </div>
  );
}
