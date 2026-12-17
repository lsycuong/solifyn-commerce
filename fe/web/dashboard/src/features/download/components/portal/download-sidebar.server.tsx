import { ExternalLink } from "lucide-react";
import { DownloadPaymentInfo } from "../../types";

interface Props {
  payment: DownloadPaymentInfo;
}

export function DownloadSidebar({ payment }: Props) {
  const mainItem = payment.items[0];

  return (
    <div className="space-y-8">
      <div className="p-5 rounded-2xl bg-white border border-zinc-200 ">
        <h3 className="text-xs  text-zinc-400  mb-8">Order Information</h3>
        <div className="space-y-5">
          <div className="flex justify-between items-start">
            <span className="text-zinc-600 dark:text-zinc-300 ">Product</span>
            <span className="text-zinc-900 text-right ">{mainItem.name}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-zinc-600 dark:text-zinc-300 ">Status</span>
            <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full  border border-emerald-100 ">
              {payment.status}
            </span>
          </div>

          <div className="flex justify-between items-center pt-5 border-t border-zinc-50">
            <span className="text-zinc-600 dark:text-zinc-300 ">Payment ID</span>
            <span className=" text-zinc-400 ">{payment.paymentId}</span>
          </div>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-zinc-200  text-center">
        <p className="text-xs text-zinc-600 dark:text-zinc-300  mb-5">Need technical assistance?</p>
        <a
          href="mailto:support@solifyn.com"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-zinc-50 text-zinc-900 rounded-xl text-xs  hover:bg-zinc-100 transition-all border border-zinc-200 active:scale-[0.98]"
        >
          Contact Merchant
          <ExternalLink className="w-3.5 h-3.5 opacity-40" />
        </a>
      </div>
    </div>
  );
}
