/**
 * Auth routes use Supabase client in RSC/prerender paths; skip static generation
 * so Render builds succeed when NEXT_PUBLIC_* env is only guaranteed at runtime.
 */
export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
