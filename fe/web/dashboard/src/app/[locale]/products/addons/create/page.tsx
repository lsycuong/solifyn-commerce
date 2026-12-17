import AddonForm from "@/features/products/components/addons/addon-form.client";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

export async function generateMetadata() {
  return {
    title: "Create Add-on | Products",
    description: "Attach a new product configuration as a subscription addon."
  };
}

export default async function CreateAddonPage() {
  return (
    <LiveModeGuard>
      <AddonForm mode="create" />
    </LiveModeGuard>
  );
}
