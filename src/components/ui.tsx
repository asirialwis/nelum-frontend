import type { ComponentProps, ReactNode } from "react";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
      {/* eslint-disable-next-line @next/next/no-img-element -- a tiny static svg */}
      <img src="/icon.svg" alt="" width={28} height={28} />
      Nelum
    </span>
  );
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">{children}</h1>
      {action}
    </div>
  );
}

export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`rounded-xl border border-line bg-card ${className}`} {...props} />;
}

export const buttonStyles = {
  primary:
    "inline-flex min-h-11 items-center justify-center rounded-lg bg-lotus px-5 font-medium text-white hover:bg-lotus-dark disabled:opacity-60",
  secondary:
    "inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-card px-5 font-medium hover:border-muted disabled:opacity-60",
};

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: keyof typeof buttonStyles }) {
  return <button className={`${buttonStyles[variant]} ${className}`} {...props} />;
}

const control =
  "min-h-11 w-full rounded-lg border border-line bg-card px-3 placeholder:text-muted aria-invalid:border-alert";

type FieldProps = { label: string; name: string; error?: string; hint?: string };

function FieldFrame({ label, name, error, hint, children }: FieldProps & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${name}-help`} className={`mt-1 text-sm ${error ? "text-alert" : "text-muted"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function Field({ label, name, error, hint, ...input }: FieldProps & ComponentProps<"input">) {
  return (
    <FieldFrame {...{ label, name, error, hint }}>
      <input
        id={name}
        name={name}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${name}-help` : undefined}
        {...input}
      />
    </FieldFrame>
  );
}

export function Select({ label, name, error, hint, ...select }: FieldProps & ComponentProps<"select">) {
  return (
    <FieldFrame {...{ label, name, error, hint }}>
      <select
        id={name}
        name={name}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${name}-help` : undefined}
        {...select}
      />
    </FieldFrame>
  );
}

export function OtpField({ error }: { error?: string }) {
  return (
    <Field
      label="Code from your authenticator app"
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      title="6 digits"
      maxLength={6}
      required
      autoFocus
      error={error}
    />
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-alert-tint px-4 py-3 text-sm text-alert">
      {children}
    </p>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-muted">{children}</p>;
}
