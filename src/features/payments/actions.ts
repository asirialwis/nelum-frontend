"use server";

import { refresh } from "next/cache";
import { api, toResult, type Result } from "@/lib/api";
import type { Payment } from "@/lib/types";

export type TransferInput = {
  sourceAccount: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  amount: string;
  note: string;
};

export type BillInput = { sourceAccount: string; billerCode: string; reference: string; amount: string };

export async function createTransfer(input: TransferInput, idempotencyKey: string): Promise<Result<Payment>> {
  return create("/payments/transfers", input, idempotencyKey);
}

export async function createBill(input: BillInput, idempotencyKey: string): Promise<Result<Payment>> {
  return create("/payments/bills", input, idempotencyKey);
}

export async function authorisePayment(id: string, code: string): Promise<Result<Payment>> {
  const result = await toResult(
    api<Payment>(`/payments/${encodeURIComponent(id)}/authorise`, { method: "POST", body: { code } }),
  );
  refresh(); // balances and the notification count have changed
  return result;
}

function create(path: string, body: TransferInput | BillInput, key: string): Promise<Result<Payment>> {
  return toResult(api<Payment>(path, { method: "POST", body, headers: { "Idempotency-Key": key } }));
}
