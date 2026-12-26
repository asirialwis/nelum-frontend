import type { Metadata } from "next";
import { Card, Logo } from "@/components/ui";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <Logo />
      <Card className="mt-6 p-6">
        <h1 className="mb-5 text-xl font-semibold">Sign in</h1>
        <LoginForm />
      </Card>
      <p className="mt-5 text-sm text-muted">
        Nelum is a demonstration project, not a real bank. Never enter details from your own bank here.
      </p>
    </main>
  );
}
