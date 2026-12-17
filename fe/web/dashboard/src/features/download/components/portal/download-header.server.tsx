import { ShoppingBag } from "lucide-react";
import { DownloadPaymentInfo } from "../../types";

interface Props {
  payment: DownloadPaymentInfo;
}

export function DownloadHeader({ payment }: Props) {
  return (
    <div className="flex flex-col items-center text-center mb-20">
      <div className="mb-8">
        {payment.logoUrl || payment.businessAvatarUrl ? (
          <img
            src={payment.logoUrl || payment.businessAvatarUrl}
            alt={payment.businessName}
            className="w-14 h-14 rounded-lg  border border-zinc-200"
          />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-white border border-zinc-300 flex items-center justify-center">
            <ShoppingBag className="w-7 h-7 text-zinc-600" />
          </div>
        )}
      </div>

      <h1 className="text-xl  tracking-tight text-zinc-900 mb-4">
        Digital Delivery Portal
      </h1>

      <p className="text-zinc-600 dark:text-zinc-300 ">
        Secured download for <span className="text-zinc-900">{payment.customerName}</span> • Order of <span className="text-zinc-900">{payment.businessName}</span>
      </p>
    </div>
  );
}
