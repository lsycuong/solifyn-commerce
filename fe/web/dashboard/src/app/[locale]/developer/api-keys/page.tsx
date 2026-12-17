import { setRequestLocale } from "next-intl/server";
import { ApiKeysClient } from "@/features/developer/components/api-keys.client";

export async function generateMetadata() {
  return {
    title: "API Keys | Solifyn",
  };
}

export default async function ApiKeysPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pb-20 pt-6 max-w-8xl mx-auto">
      <ApiKeysClient />
    </div>
  );
}
