"use server";

import { refresh } from "next/cache";
import { api, toResult, type Result } from "@/lib/api";
import type { Payee } from "@/lib/types";

export async function addPayee(form: FormData): Promise<Result<Payee>> {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const result = await toResult(
    api<Payee>("/payees", {
      method: "POST",
      body: {
        nickname: text("nickname"),
        bankCode: text("bankCode"),
        accountNumber: text("accountNumber").replace(/\s/g, ""),
        accountName: text("accountName"),
        code: text("code"),
      },
    }),
  );
  if (result.ok) refresh();
  return result;
}

export async function removePayee(id: string): Promise<void> {
  await api(`/payees/${encodeURIComponent(id)}`, { method: "DELETE" });
  refresh();
}
