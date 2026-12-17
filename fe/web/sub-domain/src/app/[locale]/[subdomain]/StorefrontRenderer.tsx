
import MarketplaceTemplate from "./MarketplaceTemplate";

export interface StorefrontRendererProps {
  subdomain: string;
  initialConfig: any;
  products: any[];
  merchantId: string;
  merchant?: any;
}

export default function StorefrontRenderer(props: StorefrontRendererProps) {
  return (
    <MarketplaceTemplate
      merchant={props.merchant}
      products={props.products}
    />
  );
}
