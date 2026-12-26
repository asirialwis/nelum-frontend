"use client";

import { useActionState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { changeAddress } from "./actions";

export function AddressForm({ address }: { address: string }) {
  const [result, action, pending] = useActionState(changeAddress, null);
  return (
    <form action={action} className="space-y-4">
      {result && !result.ok && <Alert>{result.message}</Alert>}
      <Field label="Postal address" name="address" key={address} defaultValue={address} autoComplete="street-address" required maxLength={250} />
      <div className="flex items-center gap-3">
        <Button disabled={pending}>{pending ? "Saving…" : "Save address"}</Button>
        <p role="status" className="text-sm text-leaf">
          {result?.ok && !pending && "Address saved"}
        </p>
      </div>
    </form>
  );
}
