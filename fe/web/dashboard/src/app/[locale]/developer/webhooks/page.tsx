import { setRequestLocale } from "next-intl/server";
import { WebhooksClient } from "@/features/developer/components/webhooks.client";

export async function generateMetadata() {
  return {
    title: "Webhooks | Solifyn",
  };
}

export default async function WebhooksPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pb-20 pt-6 max-w-8xl mx-auto">
      <WebhooksClient />
    </div>
  );
}
