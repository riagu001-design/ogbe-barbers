import { ukNow } from "@/lib/booking-types";
import { getCustomers, getPackages } from "@/lib/customers";
import Members from "./Members";

export default async function Page() {
  const [customers, packages] = await Promise.all([getCustomers(), getPackages()]);
  return <Members customers={customers} packages={packages} today={ukNow().date} />;
}
