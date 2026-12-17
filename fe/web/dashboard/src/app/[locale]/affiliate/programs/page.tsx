import { setRequestLocale } from "next-intl/server";
import { MyProgramsContainer } from "@/features/affiliate/components/program/my-programs-container.server";
import { ProgramSkeleton } from "@/features/affiliate/components/program/program-skeleton.server";
import { Suspense } from "react";

export async function generateMetadata() {
  return {
    title: "My Affiliate Programs | Solifyn",
  };
}

export default async function MyProgramsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const resolvedSearchParams = await searchParams;

  return (
    <div className="pb-20 pt-6 max-w-8xl mx-auto">
      <Suspense fallback={<ProgramSkeleton />}>
        <MyProgramsContainer searchParams={resolvedSearchParams} locale={locale} />
      </Suspense>
    </div>
  );
}

