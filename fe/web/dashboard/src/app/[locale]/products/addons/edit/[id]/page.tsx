import AddonForm from "@/features/products/components/addons/addon-form.client";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return {
    title: `Edit Add-on ${id} | Products`,
    description: "Update the configuration details for this subscription addon."
  };
}

export default async function EditAddonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <LiveModeGuard>
      <AddonForm mode="edit" addonProductId={id} />
    </LiveModeGuard>
  );
}
