"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { Plus, Trash2, ShieldCheck, Loader2, Sparkles, Layers } from "lucide-react";
import { Toast } from "@/components/ui/Toast";
import { useTranslations } from "next-intl";

interface AddonConfig {
  productId: string;
  minQuantity: number;
  maxQuantity?: number | null;
  priceOverride?: number | null;
  isSeatAddon: boolean;
}

interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  pricingType: string;
  metadata: any;
  addons?: any[];
}

export default function AddonsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [attachedAddons, setAttachedAddons] = useState<AddonConfig[]>([]);

  // Loading & Action states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ isOpen: boolean; message: string; type: "success" | "error" }>({
    isOpen: false,
    message: "",
    type: "success",
  });

  // Form states for adding a new addon
  const [newAddonId, setNewAddonId] = useState<string>("");
  const [minQty, setMinQty] = useState<number>(0);
  const [maxQty, setMaxQty] = useState<string>("");
  const [priceOverride, setPriceOverride] = useState<string>("");
  const [isSeatAddon, setIsSeatAddon] = useState<boolean>(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await apiFetch("/products");
        const items = res.items || res || [];
        setProducts(items);

        // Default to first active subscription
        const subs = items.filter(
          (p: Product) => p.pricingType === "renewal" || p.pricingType === "usage_based"
        );
        if (subs.length > 0) {
          setSelectedParentId(subs[0].id);
        }
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  // Update attached addons state when selected parent product changes
  useEffect(() => {
    if (!selectedParentId) return;
    const parent = products.find((p) => p.id === selectedParentId);
    if (parent) {
      const addons = parent.addons || [];
      setAttachedAddons(addons);
    }
  }, [selectedParentId, products]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ isOpen: true, message, type });
  };

  const activeSubscriptions = products.filter(
    (p) => p.pricingType === "renewal" || p.pricingType === "usage_based"
  );

  const availableAddonCandidates = products.filter(
    (p) => p.id !== selectedParentId
  );

  const handleAddAddon = () => {
    if (!newAddonId) {
      showToast("Please select a product to add as an addon.", "error");
      return;
    }
    if (attachedAddons.some((a) => a.productId === newAddonId)) {
      showToast("This product is already attached as an addon.", "error");
      return;
    }

    const newAddon: AddonConfig = {
      productId: newAddonId,
      minQuantity: minQty,
      maxQuantity: maxQty ? parseInt(maxQty) : null,
      priceOverride: priceOverride ? parseFloat(priceOverride) : null,
      isSeatAddon: isSeatAddon,
    };

    setAttachedAddons([...attachedAddons, newAddon]);

    // Reset Form
    setNewAddonId("");
    setMinQty(0);
    setMaxQty("");
    setPriceOverride("");
    setIsSeatAddon(false);
    showToast("Addon added to configuration. Remember to save changes!", "success");
  };

  const handleRemoveAddon = (productId: string) => {
    setAttachedAddons(attachedAddons.filter((a) => a.productId !== productId));
    showToast("Addon removed. Remember to save changes!", "success");
  };

  const handleSave = async () => {
    if (!selectedParentId) return;
    setSaving(true);
    try {
      const parent = products.find((p) => p.id === selectedParentId);
      if (!parent) return;

      const cleanMetadata = { ...(parent.metadata || {}) };
      delete cleanMetadata.addons;

      await apiFetch(`/products/${selectedParentId}`, {
        method: "PATCH",
        body: JSON.stringify({
          metadata: cleanMetadata,
          addons: attachedAddons,
        }),
      });

      // Update local products copy
      setProducts(
        products.map((p) =>
          p.id === selectedParentId ? { ...p, metadata: cleanMetadata, addons: attachedAddons } : p
        )
      );

      showToast("Addons configured successfully!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to save addon configurations.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-650 dark:text-zinc-400" />
      </div>
    );
  }

  const selectedParent = products.find((p) => p.id === selectedParentId);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      {/* Selector Card */}
      <div className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xl shadow-zinc-500/5">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-zinc-100 dark:bg-zinc-900 rounded-xl">
            <Layers className="w-5 h-5 text-zinc-800 dark:text-zinc-200" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-200">Subscription Product</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Select a subscription package to configure its add-ons</p>
          </div>
        </div>

        <select
          value={selectedParentId}
          onChange={(e) => setSelectedParentId(e.target.value)}
          className="w-full h-11 px-4 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-zinc-900 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/5 dark:focus:ring-white/5 transition-all"
        >
          {activeSubscriptions.length === 0 ? (
            <option value="">No active subscriptions found</option>
          ) : (
            activeSubscriptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.currency.toUpperCase()} {p.price})
              </option>
            ))
          )}
        </select>
      </div>

      {selectedParentId && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form / Configuration Panel */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xl shadow-zinc-500/5">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-200">Attach New Add-on</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1">Select Addon Product</label>
                  <select
                    value={newAddonId}
                    onChange={(e) => setNewAddonId(e.target.value)}
                    className="w-full h-10 px-3 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm text-zinc-900 dark:text-zinc-200 focus:outline-none"
                  >
                    <option value="">-- Select Product --</option>
                    {availableAddonCandidates.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.currency.toUpperCase()} {p.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1">Min Quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={minQty}
                      onChange={(e) => setMinQty(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full h-10 px-3 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm text-zinc-900 dark:text-zinc-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1">Max Quantity (Optional)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="Unlimited"
                      value={maxQty}
                      onChange={(e) => setMaxQty(e.target.value)}
                      className="w-full h-10 px-3 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm text-zinc-900 dark:text-zinc-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1">Price Override (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={`Using base price if empty`}
                    value={priceOverride}
                    onChange={(e) => setPriceOverride(e.target.value)}
                    className="w-full h-10 px-3 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm text-zinc-900 dark:text-zinc-200 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3 py-2 px-1">
                  <input
                    type="checkbox"
                    id="isSeatAddon"
                    checked={isSeatAddon}
                    onChange={(e) => setIsSeatAddon(e.target.checked)}
                    className="w-4.5 h-4.5 rounded border-zinc-300 dark:border-zinc-800 text-zinc-900 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <label htmlFor="isSeatAddon" className="text-sm text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                    Is Seat Add-on?
                    <span className="block text-xs text-zinc-600 dark:text-zinc-400">Increments license activation limits on purchase</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleAddAddon}
                  className="w-full h-10 mt-2 bg-zinc-900 dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Add Addon
                </button>
              </div>
            </div>
          </div>

          {/* Connected Addons Listing */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xl shadow-zinc-500/5">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-200">Attached Add-ons</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-500">Currently configured products that customers can buy alongside {selectedParent?.name}</p>
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-zinc-200 rounded-lg text-xs transition-all active:scale-[0.98] flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Configurations
                </button>
              </div>

              {attachedAddons.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                  <Layers className="w-8 h-8 text-zinc-400 mb-3" />
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">No addons attached to this subscription package</p>
                  <p className="text-xs text-zinc-500">Configure and add items using the side panel</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {attachedAddons.map((addon, idx) => {
                    const matchedProd = products.find((p) => p.id === addon.productId);
                    if (!matchedProd) return null;

                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200/20 dark:border-zinc-800/40 rounded-xl"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-200">
                              {matchedProd.name}
                            </span>
                            {addon.isSeatAddon && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-2xs font-medium rounded-full">
                                <ShieldCheck className="w-3 h-3" />
                                Seat
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
                            <span>
                              Price:{" "}
                              <span className="text-zinc-900 dark:text-zinc-200">
                                {addon.priceOverride !== undefined && addon.priceOverride !== null
                                  ? `${matchedProd.currency.toUpperCase()} ${addon.priceOverride}`
                                  : `${matchedProd.currency.toUpperCase()} ${matchedProd.price}`}
                              </span>
                              {addon.priceOverride !== undefined && addon.priceOverride !== null && (
                                <span className="text-zinc-400 ml-1">(Base: {matchedProd.price})</span>
                              )}
                            </span>
                            <span>•</span>
                            <span>Limits: {addon.minQuantity} - {addon.maxQuantity || "Unlimited"}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveAddon(addon.productId)}
                          className="p-2 text-zinc-600 hover:text-red-500 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
}
