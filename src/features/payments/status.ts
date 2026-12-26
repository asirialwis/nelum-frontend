import type { Payment } from "@/lib/types";

type Tone = "good" | "bad" | "wait";

const statuses: Record<Payment["status"], { label: string; tone: Tone }> = {
  PENDING_AUTHORISATION: { label: "Not confirmed", tone: "wait" },
  PROCESSING: { label: "In progress", tone: "wait" },
  DEBITED: { label: "In progress", tone: "wait" },
  COMPLETED: { label: "Sent", tone: "good" },
  FAILED: { label: "Not sent", tone: "bad" },
  REVERSED: { label: "Returned", tone: "bad" },
  EXPIRED: { label: "Expired", tone: "bad" },
};

export const paymentStatus = (p: Payment) => statuses[p.status];

const reasons: Record<string, string> = {
  INSUFFICIENT_FUNDS: "There was not enough money in the account.",
  BENEFICIARY_ACCOUNT_INVALID: "The other bank does not recognise that account number.",
  ACCOUNT_NOT_ACTIVE: "One of the accounts cannot be used right now.",
};

export function paymentOutcome(p: Payment): { title: string; detail: string } {
  const reason = reasons[p.failureCode ?? ""] ?? "";
  switch (p.status) {
    case "COMPLETED":
      return { title: "Payment sent", detail: `${p.destinationName} has been paid.` };
    case "REVERSED":
      return { title: "Payment returned", detail: `${reason} The money and any fee are back in your account.`.trim() };
    case "FAILED":
      return { title: "Payment not sent", detail: `${reason} No money left your account.`.trim() };
    default:
      return {
        title: "Payment in progress",
        detail: "The other bank has not answered yet. Do not send it again. We will notify you when it finishes.",
      };
  }
}
