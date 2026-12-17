import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { NewBusinessWizardServer } from "@/features/organizations/components/new-business-wizard.server";

export async function generateMetadata() {
  return {
    title: "New Business | Solifyn",
  };
}

export default async function NewBusinessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { locale } = await params;
  const { ref } = await searchParams;
  setRequestLocale(locale);

  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[450px] space-y-4">
        <div className="w-10 h-10 border-4 border-zinc-300 border-t-zinc-900 rounded-full animate-spin dark:border-zinc-800 dark:border-t-zinc-200" />
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">Loading wizard...</p>
      </div>
    }>
      <NewBusinessWizardServer referredByCode={ref} />
    </Suspense>
  );
}
