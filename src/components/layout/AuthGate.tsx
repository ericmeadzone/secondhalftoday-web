import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

interface AuthGateProps {
  children: React.ReactNode;
}

export async function AuthGate({ children }: AuthGateProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return <>{children}</>;
}
