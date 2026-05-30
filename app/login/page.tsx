import { AuthForm } from "@/components/AuthForm";
import { login } from "./actions";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <AuthForm mode="login" action={login} />
    </main>
  );
}
