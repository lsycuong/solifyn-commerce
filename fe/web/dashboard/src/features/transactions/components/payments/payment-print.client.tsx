"use client";

import { useQuery } from "@tanstack/react-query";
import { RefreshCw, ShieldCheck, Menu, Printer, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import { TransactionsService } from "../../services/transactions.service";
import { IPayment } from "../../types";

interface PaymentPrintClientProps {
  id: string;
  initialPayment: IPayment;
  forbidden?: boolean;
}

export function PaymentPrintClient({
  id,
  initialPayment,
  forbidden: initialForbidden = false
}: PaymentPrintClientProps) {
  const { data: payment, isLoading } = useQuery({
    queryKey: ['transactions', 'payments', id, 'print'],
    queryFn: () => TransactionsService.getPaymentDetails(id),
    initialData: initialPayment,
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

  if (isLoading && !payment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-zinc-950">
        <RefreshCw className="w-8 h-8 animate-spin text-zinc-400" />
        <p className=" text-zinc-400">Preparing Invoice...</p>
      </div>
    );
  }

  if (initialForbidden || !payment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 text-center bg-zinc-950">
        <ShieldCheck className="w-12 h-12 text-red-500" />
        <h2 className="text-xl text-zinc-200">Access Denied</h2>
        <p className="text-zinc-400 max-w-md">You do not have permission to view this invoice.</p>
      </div>
    );
  }

  const subtotal = (payment as any).subtotal || payment.total_amount || 0;
  const taxAmount = (payment as any).tax_amount || 0;
  const total = payment.total_amount || 0;
  const items = (payment as any).product_cart || [
    {
      name: (payment as any).productName || 'Digital Product / Service',
      quantity: 1,
      price: subtotal,
      tax_rate: subtotal > 0 ? (taxAmount / subtotal) : 0,
      tax_amount: taxAmount,
      amount: subtotal
    }
  ];

  return (
    <div className="min-h-screen bg-[#525659] text-white flex flex-col font-sans overflow-hidden">
      {/* PDF Viewer Top Toolbar (no-print) */}
      <header className="h-12 bg-[#323639] border-b border-[#202124] flex items-center justify-between px-4 select-none no-print shrink-0">
        <div className="flex items-center gap-3">
          <Menu className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer transition-colors" />
          <div className="h-4 w-[1px] bg-zinc-700" />
          <span className="text-sm font-medium text-zinc-200 truncate max-w-[200px] md:max-w-none">
            Invoice_{payment.payment_id}.pdf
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

        {/* PDF Canvas Viewport */}
        <main className="flex-1 bg-[#525659] overflow-y-auto flex flex-col items-center py-8 px-4 print:py-0 print:px-0">


          {/* Centered White Sheet Paper */}
          <div id="invoice-sheet" className="w-full max-w-[850px] bg-white text-zinc-900 shadow-2xl rounded-md border border-zinc-300 p-12 md:p-16 aspect-[1/1.414] relative flex flex-col print:p-0 print:border-none print:shadow-none print:m-0 print:w-full print:h-auto print:rounded-none overflow-hidden">
            {/* Decorative Top Accent Bar */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-cyan-500 no-print print:block" />

            {/* Header */}
            <div className="flex justify-between items-start mb-12 border-b border-zinc-100 pb-8 mt-2">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight text-zinc-950 flex items-center gap-3">
                  Invoice
                </h1>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-bold text-zinc-900">{(payment as any).businessName || 'Fyntech Solutions'}</h2>
              </div>
            </div>

            {/* Meta Info Column */}
            <div className="flex justify-end mb-12">
              <div className="w-full max-w-sm space-y-2.5 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Invoice Number</span>
                  <span className="font-bold text-zinc-900 select-all font-mono">{payment.payment_id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Invoice Date</span>
                  <span className="font-bold text-zinc-900">{formatDate(payment.created_at)}</span>
                </div>
              </div>
            </div>

            {/* Billing Details */}
            <div className="grid grid-cols-2 gap-12 mb-12 text-sm">
              <div>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Billed to</h3>
                <div className="text-zinc-600 space-y-1.5 leading-relaxed">
                  <p className="text-zinc-900 font-bold text-base">{(payment as any).customer?.name || (payment as any).customerEmail || 'Customer'}</p>
                  <p className="text-zinc-500 font-medium">{(payment as any).customer?.email || '—'}</p>
                  {(payment as any).billing && (
                    <p className="text-zinc-600 whitespace-pre-line">
                      {[
                        (payment as any).billing.street,
                        (payment as any).billing.city,
                        (payment as any).billing.state,
                        (payment as any).billing.zipcode,
                        (payment as any).billing.country,
                      ].filter(Boolean).join('\n')}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-bold text-zinc-455 uppercase tracking-wider mb-3">From</h3>
                {total === 0 ? (
                  /* $0 test orders — show Solifyn branding, no address */
                  <div className="text-zinc-600 space-y-1.5 leading-relaxed">
                    <p className="text-zinc-900 font-bold text-base">Solifyn</p>
                    <p className="text-zinc-400 text-xs font-medium">support@solifyn.com</p>
                  </div>
                ) : (
                  /* Paid orders — show Whop company address */
                  <div className="text-zinc-600 space-y-1.5 leading-relaxed">
                    <p className="text-zinc-900 font-bold text-base">Whop</p>
                    <p className="text-zinc-500 whitespace-pre-line">300 Kent Ave\nSTE 401\nBrooklyn, New York 11249\nUnited States</p>
                    <p className="text-zinc-400 text-xs font-medium mt-1">hello@whop.com</p>
                  </div>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="mb-12 flex-1">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-bold text-zinc-400 uppercase tracking-wider text-left">
                    <th className="pb-3 text-left">Product</th>
                    <th className="pb-3 text-center">Qty</th>
                    <th className="pb-3 text-right">Price</th>
                    <th className="pb-3 text-right">Tax (%)</th>
                    <th className="pb-3 text-right">Tax Amount</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="text-zinc-700 divide-y divide-zinc-100 text-sm">
                  {items.map((item: any, idx: number) => {
                    const itemPrice = item.price !== undefined ? item.price : subtotal;
                    const itemQty = item.quantity || 1;
                    const itemTaxRate = item.tax_rate !== undefined ? item.tax_rate : (subtotal > 0 ? (taxAmount / subtotal) : 0);
                    const itemTaxAmount = item.tax_amount !== undefined ? item.tax_amount : (taxAmount / items.length);
                    const itemAmount = item.amount !== undefined ? item.amount : (itemPrice * itemQty);

                    return (
                      <tr key={idx}>
                        <td className="py-4 text-left font-medium text-zinc-900">{item.name || 'Digital Access / Service'}</td>
                        <td className="py-4 text-center text-zinc-700">{itemQty}</td>
                        <td className="py-4 text-right text-zinc-700">{formatCurrency(itemPrice, payment.currency)}</td>
                        <td className="py-4 text-right text-zinc-700">{(itemTaxRate * 100).toFixed(2)}%</td>
                        <td className="py-4 text-right text-zinc-700">{formatCurrency(itemTaxAmount, payment.currency)}</td>
                        <td className="py-4 text-right font-medium text-zinc-900">{formatCurrency(itemAmount, payment.currency)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end border-t border-zinc-150 pt-8 mt-auto">
              <div className="w-64 space-y-3 text-sm">
                <div className="flex justify-between text-zinc-650">
                  <span>Subtotal</span>
                  <span className="font-medium text-zinc-800">{formatCurrency(subtotal, payment.currency)}</span>
                </div>
                <div className="flex justify-between text-zinc-650">
                  <span>Total Tax</span>
                  <span className="font-medium text-zinc-800">{formatCurrency(taxAmount, payment.currency)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-zinc-950 border-t border-zinc-100 pt-3">
                  <span>Total</span>
                  <span>{formatCurrency(total, payment.currency)}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-16 pt-6 border-t border-zinc-100 flex justify-between items-center text-xs text-zinc-400">
              <span>Powered by Solifyn</span>
              <span>Thank you for your business!</span>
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
          body, html { 
            background: white !important; 
            margin: 0 !important; 
            padding: 0 !important;
            height: auto !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact;
          }
          #invoice-sheet { 
            border: none !important; 
            box-shadow: none !important; 
            width: 100% !important; 
            max-width: 100% !important; 
            height: 100% !important;
            min-height: 297mm !important;
            padding: 20mm !important;
            margin: 0 !important;
            border-radius: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            box-sizing: border-box !important;
          }
        }
      `}} />
    </div>
  );
}
