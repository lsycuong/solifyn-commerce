import { Metadata } from "next";
import { DownloadView } from "@/features/download/components/portal/download-view.server";

interface Props {
  params: Promise<{ id: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Digital Download | ${id}`,
    description: "Secure digital asset delivery portal",
  };
}

export default async function DownloadPage({ params }: Props) {
  const { id } = await params;

  return <DownloadView id={id} />;
}
