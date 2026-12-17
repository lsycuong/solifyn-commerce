'use client'

export default function PrintControls() {
  return (
    <div className="fixed bottom-8 right-8 no-print flex gap-4">
      <button
        onClick={() => window.close()}
        className="bg-zinc-100 hover:bg-zinc-200 text-zinc-600 px-6 py-3 rounded-full  transition-all shadow-lg shadow-zinc-200/20"
      >
        Close
      </button>
      <button
        onClick={() => window.print()}
        className="bg-black hover:bg-zinc-800 text-zinc-200 px-8 py-3 rounded-full  shadow-xl shadow-black/20 transition-all active:scale-95"
      >
        Print or Save as PDF
      </button>
    </div>
  );
}
