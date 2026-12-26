import { Select } from "@/components/ui";
import { formatAccount, formatMoney } from "@/lib/format";
import type { Account } from "@/lib/types";

export function AccountSelect({ accounts, label, name }: { accounts: Account[]; label: string; name: string }) {
  return (
    <Select label={label} name={name} required>
      {accounts.map((a) => (
        <option key={a.id} value={a.accountNumber}>
          {a.productName} {formatAccount(a.accountNumber)} ({formatMoney(a.balance)})
        </option>
      ))}
    </Select>
  );
}
