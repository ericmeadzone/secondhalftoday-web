import { AuthGate } from "@/components/layout/AuthGate";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import { getCurrentUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGate>
      <AppLayoutInner>{children}</AppLayoutInner>
    </AuthGate>
  );
}

async function AppLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <AppHeader userEmail={user?.email} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
