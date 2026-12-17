import { getDownloadPaymentInfo } from "../../services/download";
import { DownloadHeader } from "./download-header.server";
import { DownloadSidebar } from "./download-sidebar.server";
import { DownloadContent } from "./download-content.client";
import { apiFetch } from "@/lib/api-server";

interface Props {
  id: string;
}

export async function DownloadView({ id }: Props) {
  let payment;
  try {
    payment = await getDownloadPaymentInfo(id, apiFetch);
  } catch (error) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-red-50 flex items-center justify-center text-red-500 mb-6">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m10-6a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-xl  text-zinc-900 mb-2">Access Denied</h1>
        <p className="text-zinc-600 dark:text-zinc-300 max-w-sm mb-8  leading-relaxed">
          Payment not found or link has expired.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-zinc-900 selection:bg-zinc-900 selection:text-zinc-200 font-sans antialiased relative overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[400px] bg-zinc-100/50 blur-[120px] rounded-full pointer-events-none" />

      <main className="max-w-5xl mx-auto px-6 py-12 lg:py-24 relative z-10">
        <DownloadHeader payment={payment} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Client Island for Interactive Content */}
          <DownloadContent payment={payment} paymentId={id} />

          {/* Sidebar Section */}
          <div className="lg:col-span-4">
            <DownloadSidebar payment={payment} />
          </div>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-zinc-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <p className=" tracking-tight text-zinc-400">Solifyn Payments © 2026</p>
        </div>
        <div className="flex items-center gap-8  text-zinc-400">
          <a href="#" className="hover:text-zinc-900 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-zinc-900 transition-colors">Terms of Service</a>
        </div>
      </footer>
    </div>
  );
}
