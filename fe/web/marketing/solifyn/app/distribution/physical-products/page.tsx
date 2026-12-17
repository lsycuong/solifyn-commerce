// app/distribution/physical-products/page.tsx
import PhysicalProductsClient from "./physical-products-client";

export const metadata = {
  title: "Physical Products E-commerce Toolkit | Solifyn",
  description: "Customizable checkout, 100+ local payment methods, integrated Merchant of Record, and automated fulfillment webhooks.",
};

export default function PhysicalProductsPage() {
  return <PhysicalProductsClient />;
}
