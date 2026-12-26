import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/ui";
import { AddressForm } from "@/features/profile/address-form";
import { api } from "@/lib/api";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await api<Profile>("/customers/me");
  const rows = [
    ["Name", profile.fullName],
    ["NIC", profile.nic],
    ["Email", profile.email],
    ["Phone", profile.phone],
    ["Identity check", { VERIFIED: "Verified", PENDING: "In progress", REJECTED: "Not accepted" }[profile.kycStatus]],
  ];
  return (
    <>
      <PageTitle>Profile</PageTitle>
      <Card className="max-w-xl p-6">
        <dl className="mb-6 divide-y divide-line">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <AddressForm address={profile.address} />
      </Card>
    </>
  );
}
