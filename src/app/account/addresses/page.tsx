import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAddresses } from "@/lib/account/queries";
import { AddressManager } from "@/components/account/address-manager";

export const metadata: Metadata = { title: "Saved Addresses" };

export default async function AddressesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const addresses = user ? await getAddresses(user.id) : [];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink mb-8">
        Saved Addresses
      </h1>
      <AddressManager addresses={addresses} />
    </div>
  );
}
