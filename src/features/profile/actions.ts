"use server";

import { refresh } from "next/cache";
import { api, toResult, type Result } from "@/lib/api";
import type { Profile } from "@/lib/types";

export async function changeAddress(_: Result<Profile> | null, form: FormData): Promise<Result<Profile>> {
  const result = await toResult(
    api<Profile>("/customers/me/address", { method: "PUT", body: { address: String(form.get("address")) } }),
  );
  if (result.ok) refresh();
  return result;
}
