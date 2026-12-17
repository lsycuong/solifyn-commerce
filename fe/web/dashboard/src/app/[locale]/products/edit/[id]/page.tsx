import ProductForm from "@/features/products/components/products/product-form.client";
import { apiFetch } from "@/lib/api-server";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  let initialData = null;
  try {
    initialData = await apiFetch(`/products/${id}`);
  } catch (error) {
    console.error("Failed to fetch product on server:", error);
  }

  return <ProductForm productId={id} mode="edit" initialData={initialData} />;
}
