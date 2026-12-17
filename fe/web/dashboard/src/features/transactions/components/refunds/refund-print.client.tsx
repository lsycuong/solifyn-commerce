"use client";

import { useQuery } from "@tanstack/react-query";
import { RefreshCw, ShieldCheck, Menu, Printer, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import { TransactionsService } from "../../services/transactions.service";

interface RefundPrintClientProps {
  id: string;
  initialRefund: any;
  forbidden?: boolean;
}

export function RefundPrintClient({
  id,
  initialRefund,
  forbidden: initialForbidden = false
}: RefundPrintClientProps) {
  const { data: refund, isLoading } = useQuery({
    queryKey: ['transactions', 'refunds', id, 'print'],
    queryFn: () => TransactionsService.getRefundDetails(id),
    initialData: initialRefund,
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    });
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return Math.abs(amount).toLocaleString('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    });
  };

  if (isLoading && !refund) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-zinc-950">
        <RefreshCw className="w-8 h-8 animate-spin text-zinc-400" />
        <p className="text-zinc-400">Preparing Refund Receipt...</p>
      </div>
    );
  }

  if (initialForbidden || !refund) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 text-center bg-zinc-950">
        <ShieldCheck className="w-12 h-12 text-red-500" />
        <h2 className="text-xl text-zinc-200">Access Denied</h2>
        <p className="text-zinc-400 max-w-md">You do not have permission to view this refund receipt.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#525659] text-white flex flex-col font-sans overflow-hidden">
      {/* PDF Viewer Top Toolbar (no-print) */}
      <header className="h-12 bg-[#323639] border-b border-[#202124] flex items-center justify-between px-4 select-none no-print shrink-0">
        <div className="flex items-center gap-3">
          <Menu className="w-5 h-5 text-zinc-400 hover:text-white cursor-pointer transition-colors" />
          <div className="h-4 w-[1px] bg-zinc-700" />
          <span className="text-sm font-medium text-zinc-200 truncate max-w-[200px] md:max-w-none">
            RefundReceipt_{refund.refund_id}.pdf
          </span>
        </div>

        <div className="hidden md:flex items-center gap-4 text-sm text-zinc-300">
          <div className="flex items-center gap-1.5 bg-[#202124] px-2 py-0.5 rounded border border-[#404346]">
            <span>1</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-500">1</span>
          </div>
          <div className="h-4 w-[1px] bg-zinc-700" />
          <div className="flex items-center gap-2">
            <button className="p-1 hover:bg-zinc-700/50 rounded transition-colors text-zinc-400 hover:text-white">
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs bg-[#202124] px-2 py-0.5 rounded border border-[#404346]">100%</span>
            <button className="p-1 hover:bg-zinc-700/50 rounded transition-colors text-zinc-400 hover:text-white">
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-zinc-400">
          <button
            onClick={() => window.print()}
            className="p-2 hover:bg-zinc-700/50 hover:text-white rounded-full transition-colors cursor-pointer"
            title="Print or Save as PDF"
          >
            <Printer className="w-5 h-5" />
          </button>
          <button
            onClick={() => window.print()}
            className="p-2 hover:bg-zinc-700/50 hover:text-white rounded-full transition-colors cursor-pointer"
            title="Download PDF"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              if (window.opener) {
                window.close();
              } else {
                window.location.href = '/dashboard';
              }
            }}
            className="p-2 hover:bg-zinc-700/50 hover:text-white rounded-full transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* PDF Thumbnail Sidebar (no-print) */}
        <aside className="hidden lg:flex w-44 bg-[#202124] border-r border-[#1a1b1c] flex-col items-center py-6 gap-4 no-print overflow-y-auto shrink-0 select-none">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Pages</span>
          <div className="flex flex-col items-center gap-2 group cursor-pointer">
            <div className="w-28 aspect-[1/1.414] bg-white border-2 border-blue-500 shadow-lg rounded p-2 overflow-hidden flex flex-col justify-between select-none">
              <div className="flex justify-between items-center border-b border-zinc-100 pb-1">
                <div className="w-6 h-2 bg-zinc-200" />
                <div className="w-8 h-2 bg-zinc-100" />
              </div>
              <div className="space-y-1 my-2">
                <div className="w-full h-1 bg-zinc-100" />
                <div className="w-3/4 h-1 bg-zinc-100" />
              </div>
              <div className="w-full h-2 bg-zinc-100 mt-auto" />
            </div>
            <span className="text-xs text-zinc-300 font-medium bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">1</span>
          </div>
        </aside>

        {/* PDF Viewport Canvas */}
        <main className="flex-1 bg-[#525659] overflow-y-auto flex flex-col items-center py-8 px-4 print:py-0 print:px-0">
          {/* Centered White Sheet Paper */}
          <div id="invoice-sheet" className="w-full max-w-[850px] bg-white text-zinc-900 shadow-2xl rounded-md border border-zinc-300 p-12 md:p-16 aspect-[1/1.414] relative flex flex-col print:p-0 print:border-none print:shadow-none print:m-0 print:w-full print:h-auto print:rounded-none">
            {/* Header */}
            <div className="flex justify-between items-start mb-12 border-b border-zinc-100 pb-8">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">REFUND RECEIPT</h1>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-red-700 font-semibold uppercase text-[10px] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                    REFUNDED
                  </span>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-bold text-zinc-900">{refund.company_name}</h2>
              </div>
            </div>

            {/* Meta Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12 bg-zinc-50 p-6 rounded-lg border border-zinc-100 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-semibold">Refund ID</span>
                <span className="text-zinc-800 font-medium block mt-1 select-all">{refund.refund_id}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-semibold">Original Payment ID</span>
                <span className="text-zinc-800 font-medium block mt-1 select-all">{refund.payment_id}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-semibold">Type</span>
                <span className="text-zinc-800 font-bold block mt-1 uppercase">{refund.is_partial ? 'Partial Refund' : 'Full Refund'}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-semibold">Date of Refund</span>
                <span className="text-zinc-800 font-medium block mt-1">{formatDate(refund.created_at)}</span>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-2 gap-12 mb-12 text-sm">
              <div>
                <h3 className="text-xs uppercase font-bold text-zinc-400 mb-3 tracking-wider">Refunded to</h3>
                <div className="text-zinc-600 space-y-1">
                  <p className="text-zinc-900 font-semibold text-base">{refund.customer?.name || 'Customer'}</p>
                  <p className="text-zinc-500">{refund.customer?.email}</p>
                  {refund.payment_details?.card_brand && (
                    <p className="capitalize text-xs text-zinc-500 mt-2 bg-zinc-100 border border-zinc-200 w-fit px-2 py-0.5 rounded">
                      {refund.payment_details.card_brand} ending in {refund.payment_details.card_last4}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-xs uppercase font-bold text-zinc-400 mb-3 tracking-wider">Refunded from</h3>
                <div className="text-zinc-600 space-y-1">
                  <p className="text-zinc-900 font-semibold text-base">Whop Technologies Inc.</p>
                  <p>300 Kent Ave, STE 401</p>
                  <p>Brooklyn, New York 11249</p>
                  <p>United States</p>
                  <p className="text-zinc-500">hello@whop.com</p>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="mb-12 flex-1">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-bold text-zinc-400 uppercase tracking-wider text-left">
                    <th className="pb-3 text-left">Transaction ID</th>
                    <th className="pb-3 text-left">Reason</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="text-zinc-700 divide-y divide-zinc-100 text-sm">
                  <tr>
                    <td className="py-4 font-semibold text-zinc-900 select-all">{refund.payment_id}</td>
                    <td className="py-4 text-zinc-500 italic">{refund.reason || 'Standard Refund'}</td>
                    <td className="py-4 text-right font-medium text-red-600">-{formatCurrency(refund.amount, refund.currency)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-between items-end border-t border-zinc-100 pt-8 mt-auto">
              <div />
              <div className="w-64 space-y-3 text-sm">
                <div className="flex justify-between text-base font-bold text-zinc-950 border-t border-zinc-100 pt-3">
                  <span>Total Refunded</span>
                  <span className="text-red-600">-{formatCurrency(refund.amount, refund.currency)}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-16 pt-6 border-t border-zinc-100 flex justify-between items-center text-xs text-zinc-400">
              <span>Powered by Solifyn</span>
              <span>Refund processed successfully.</span>
            </div>
          </div>
        </main>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @page {
          size: A4 portrait;
          margin: 0;
        }
        @media print {
          .no-print { display: none !important; }
          body { 
            background: white !important; 
            margin: 0 !important; 
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
          }
          .min-h-screen { 
            padding: 0 !important; 
            min-height: 0 !important;
            background: white !important;
          }
          .max-w-\[850px\] { 
            border: none !important; 
            box-shadow: none !important; 
            max-width: 100% !important; 
            padding: 20mm !important;
            margin: 0 !important;
            border-radius: 0 !important;
            height: 100vh;
            display: flex;
            flex-direction: column;
          }
          .mt-32 { margin-top: auto !important; padding-top: 20px !important; }
        }
      `}} />
    </div>
  );
}
