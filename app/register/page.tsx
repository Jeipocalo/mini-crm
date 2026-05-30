import { AuthForm } from "@/components/AuthForm";
import { signup } from "../login/actions";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <AuthForm mode="register" action={signup} />
    </main>
  );
}
