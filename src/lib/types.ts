export type Account = {
  id: string;
  accountNumber: string;
  productName: string;
  type: "SAVINGS" | "CURRENT";
  status: "ACTIVE" | "FROZEN" | "CLOSED";
  currency: string;
  balance: number;
};

export type Transaction = {
  id: number;
  direction: "DEBIT" | "CREDIT";
  amount: number;
  balanceAfter: number;
  description: string;
  postedAt: string;
};

export type TransactionPage = { items: Transaction[]; nextBefore?: number };

export type PaymentStatus =
  | "PENDING_AUTHORISATION"
  | "PROCESSING"
  | "DEBITED"
  | "COMPLETED"
  | "FAILED"
  | "REVERSED"
  | "EXPIRED";

export type Payment = {
  id: string;
  type: "OWN_ACCOUNT" | "INTERNAL" | "CEFTS" | "BILL";
  status: PaymentStatus;
  sourceAccount: string;
  destinationAccount: string;
  destinationBank?: string;
  destinationName: string;
  amount: number;
  fee: number;
  currency: string;
  note?: string;
  failureCode?: string;
  createdAt: string;
};

export type Bank = { code: string; name: string };
export type Biller = { code: string; name: string; category: string; referenceLabel: string };
export type Payee = { id: string; nickname: string; bankCode: string; accountNumber: string; accountName: string };
export type Notification = { id: string; title: string; body: string; createdAt: string; read: boolean };
export type Profile = {
  fullName: string;
  nic: string;
  email: string;
  phone: string;
  address: string;
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
};

/** Must match `own-bank-code` in payment-service. */
export const OWN_BANK_CODE = "9001";
