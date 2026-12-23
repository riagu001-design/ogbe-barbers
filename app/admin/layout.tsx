import { signedIn } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Owner area | OGBE Barbers & Salon", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (await signedIn()) ? <>{children}</> : <LoginForm />;
}
