"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Field, OtpField } from "@/components/ui";
import { completeLogin, getEncryptionKey, startLogin } from "./actions";
import { encryptPassword } from "./encrypt-password";

export function LoginForm() {
  const [challengeId, setChallengeId] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function submitPassword(form: FormData) {
    setError(undefined);
    startTransition(async () => {
      const key = await getEncryptionKey();
      if (!key.ok) return setError(key.message);
      const credential = await encryptPassword(String(form.get("password")), key.data);
      const result = await startLogin(String(form.get("username")).trim(), credential);
      if (result.ok) setChallengeId(result.data.challengeId);
      else setError(result.message);
    });
  }

  function submitCode(form: FormData) {
    if (!challengeId) return;
    setError(undefined);
    startTransition(async () => {
      const result = await completeLogin(challengeId, String(form.get("code"))); // redirects on success
      if (result.ok) return;
      setError(result.message);
      if (result.code === "LOGIN_EXPIRED") setChallengeId(undefined);
    });
  }

  if (challengeId) {
    return (
      <form key="code" action={submitCode} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <OtpField />
        <Button className="w-full" disabled={pending}>
          {pending ? "Checking…" : "Sign in"}
        </Button>
        <Button type="button" variant="secondary" className="w-full" onClick={() => setChallengeId(undefined)}>
          Use a different account
        </Button>
      </form>
    );
  }

  // onSubmit with preventDefault: without JavaScript the form must not fall back to posting the password.
  return (
    <form
      key="password"
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        submitPassword(new FormData(e.currentTarget));
      }}
      className="space-y-5"
    >
      {error && <Alert>{error}</Alert>}
      <Field label="Username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={64} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required maxLength={128} />
      <Button className="w-full" disabled={pending}>
        {pending ? "Checking…" : "Continue"}
      </Button>
    </form>
  );
}
