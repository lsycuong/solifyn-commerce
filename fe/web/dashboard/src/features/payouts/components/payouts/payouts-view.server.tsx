import { PayoutsContent } from "./payouts-content.client";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

interface Props {
  locale: string;
}

export async function PayoutsView({ locale }: Props) {
  return (
    <LiveModeGuard>
      <PayoutsContent locale={locale} />
    </LiveModeGuard>
  );
}
