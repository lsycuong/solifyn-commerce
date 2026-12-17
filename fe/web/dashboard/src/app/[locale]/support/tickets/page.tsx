import { setRequestLocale } from "next-intl/server";
import { TicketsDashboard } from "@/features/tickets/components/tickets-dashboard.client";

export async function generateMetadata() {
  return {
    title: "Support Tickets | Solifyn",
  };
}

export default async function SupportTicketsPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="w-full h-full">
      <TicketsDashboard />
    </div>
  );
}
