import { use } from "react";
import CollectionForm from "@/features/products/components/collections/collection-form.client";

interface EditCollectionPageProps {
  params: Promise<{ id: string }>;
}

export default function EditCollectionPage({ params }: EditCollectionPageProps) {
  const { id } = use(params);
  return <CollectionForm id={id} mode="edit" />;
}
