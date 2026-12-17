"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, Check, Loader2, Layers, Trash2, ChevronDown, ShieldCheck, Info } from "lucide-react";
import { SideModal } from "@/components/ui/SideModal";
import { apiFetch } from "@/lib/api";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrencySymbol } from "@/lib/currencies";
import { Link } from "@/i18n/routing";

interface AddonSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  addons: any[];
  onUpdate: (addons: any[]) => void;
  currency: string;
  currentProductId?: string;
}

export function AddonSelectModal({
  isOpen,
  onClose,
  addons,
  onUpdate,
  currency,
  currentProductId,
}: AddonSelectModalProps) {
  const t = useTranslations('addons');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [localAddons, setLocalAddons] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadProducts();
      const mapped = (addons || []).map((a: any) => ({
        ...a,
        isSeatAddon: a.isSeatAddon !== undefined ? a.isSeatAddon : false,
      }));
      setLocalAddons(mapped);
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/products?pricingType=addon");
      const items = res.items || res || [];
      setProducts(items);
    } catch (error) {
      console.error("Failed to fetch products for addons:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddon = (product: any) => {
    if (localAddons.some(a => a.productId === product.id || a.productId === product.whopId)) return;

    setLocalAddons([
      ...localAddons,
      {
        productId: product.whopId || product.id,
        product,
        minQuantity: 0,
        maxQuantity: null,
        priceOverride: null,
        isSeatAddon: false,
      }
    ]);
    setShowDropdown(false);
  };

  const handleRemoveAddon = (productId: string) => {
    setLocalAddons(localAddons.filter(a => a.productId !== productId));
  };

  const handleUpdateValue = (productId: string, field: string, value: any) => {
    setLocalAddons(localAddons.map(a => {
      if (a.productId !== productId) return a;

      let val = value;
      if (field === 'minQuantity') {
        val = Math.max(0, parseInt(value) || 0);
      } else if (field === 'maxQuantity') {
        val = value === "" ? null : Math.max(1, parseInt(value) || 1);
      } else if (field === 'priceOverride') {
        val = value === "" ? null : Math.max(0, parseFloat(value) || 0);
      } else if (field === 'isSeatAddon') {
        val = !!value;
      }

      return { ...a, [field]: val };
    }));
  };

  const handleSave = () => {
    // Strip product details objects before saving (as the parent/backend only expects AddonConfig objects)
    const dataToSave = localAddons.map(({ product, ...rest }) => rest);
    onUpdate(dataToSave);
    onClose();
  };

  const serializeAddons = (list: any[]) => {
    return JSON.stringify(
      (list || []).map((a) => ({
        productId: a.productId,
        minQuantity: Number(a.minQuantity) || 0,
        maxQuantity: a.maxQuantity === null ? null : Number(a.maxQuantity),
        priceOverride: a.priceOverride === null ? null : Number(a.priceOverride),
        isSeatAddon: !!a.isSeatAddon,
      })).sort((x, y) => x.productId.localeCompare(y.productId))
    );
  };

  const hasChanges = serializeAddons(localAddons) !== serializeAddons(addons);

  const availableAddons = products.filter(p => {
    const isCurrentProduct = currentProductId && (p.id === currentProductId || p.whopId === currentProductId);
    const isAlreadyAttached = localAddons.some(a => a.productId === p.id || (p.whopId && a.productId === p.whopId));
    return !isCurrentProduct && !isAlreadyAttached;
  });

  return (
    <SideModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('associate.title')}
      description={t('associate.desc')}
      closeOnOutsideClick={!hasChanges}
      footer={
        <div className="space-y-4 w-full">
          {hasChanges && (
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500 bg-amber-50/50 dark:bg-amber-500/10 p-2 rounded-lg border border-amber-100 dark:border-amber-500/20 animate-in fade-in slide-in-from-bottom-1">
              <Info className="w-3.5 h-3.5" />
              {t('associate.unsavedChanges')}
            </div>
          )}
          <div className="flex items-center gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 bg-zinc-50 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-300 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-zinc-200 dark:border-zinc-800"
            >
              {t('associate.cancel')}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-[2] py-2 px-4 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg hover:opacity-90 transition-opacity"
            >
              {t('form.saveChanges')}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex pt-1">
          <Link
            href="/products/addons/create"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-200  rounded-lg transition-all active:scale-95 "
          >
            <Plus className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-400" />
            {t('createAddon')}
          </Link>
        </div>

        {/* Selection Dropdown */}
        <div className="space-y-2">
          <label className="text-zinc-900 dark:text-zinc-200 ml-1">
            {t('associate.addLabel')}
          </label>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full flex mt-3 items-center justify-between px-3.5 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 transition-all"
            >
              <span className="">{t('associate.choosePlaceholder')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute z-50 w-full mt-1 bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl max-h-60 overflow-y-auto custom-scrollbar"
                >
                  {loading ? (
                    <div className="p-3 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-zinc-455" /></div>
                  ) : availableAddons.length > 0 ? (
                    <div className="p-1">
                      {availableAddons.map(prod => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => handleAddAddon(prod)}
                          className="w-full rounded-md flex items-center gap-3 px-3.5 py-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-left transition-colors"
                        >
                          <div className="w-6 h-6 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                            {prod.imageUrl ? (
                              <img
                                src={prod.imageUrl.startsWith("http") ? prod.imageUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${prod.imageUrl}`}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Layers className="w-3.5 h-3.5 text-zinc-400" />
                            )}
                          </div>
                          <div>
                            <p className="text-zinc-900 dark:text-zinc-200  font-medium">{prod.name}</p>
                            <p className="text-2xs text-zinc-600">{prod.currency.toUpperCase()} {prod.price}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center  text-zinc-600 dark:text-zinc-300 italic">{t('associate.noProductsAvailable')}</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Addons List */}
        <div className="space-y-4">
          {localAddons.map((addon) => {
            const matchedProd = products.find(p => p.id === addon.productId || p.whopId === addon.productId) || addon.product;
            const displayName = matchedProd?.name || addon.productId;
            const basePrice = matchedProd?.price ? `${matchedProd.currency.toUpperCase()} ${matchedProd.price}` : "";

            return (
              <div key={addon.productId} className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-4 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                      {matchedProd?.imageUrl ? (
                        <img
                          src={matchedProd.imageUrl.startsWith("http") ? matchedProd.imageUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${matchedProd.imageUrl}`}
                          alt={displayName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Layers className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </div>
                    <h4 className="text-zinc-900 dark:text-zinc-200">{displayName}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveAddon(addon.productId)}
                    className="p-1 text-zinc-500 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Min Quantity */}
                  <div className="space-y-2">
                    <label className=" text-zinc-650 dark:text-zinc-300 ml-0.5 font-medium">
                      {t('associate.minQuantity')}
                    </label>
                    <input
                      type="number"
                      value={addon.minQuantity}
                      min="0"
                      onChange={(e) => handleUpdateValue(addon.productId, 'minQuantity', e.target.value)}
                      className="w-full mt-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-md py-2 px-3 text-zinc-900 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-zinc-500/10 transition-all "
                      placeholder="0"
                    />
                  </div>

                  {/* Max Quantity */}
                  <div className="space-y-2">
                    <label className=" text-zinc-655 dark:text-zinc-300 ml-0.5 font-medium">
                      {t('associate.maxQuantity')}
                    </label>
                    <input
                      type="number"
                      value={addon.maxQuantity === null ? "" : addon.maxQuantity}
                      min="1"
                      onChange={(e) => handleUpdateValue(addon.productId, 'maxQuantity', e.target.value)}
                      className="w-full mt-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-md py-2 px-3 text-zinc-900 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-zinc-500/10 transition-all "
                      placeholder={t('associate.unlimited')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  {/* Price Override */}
                  <div className="space-y-2">
                    <label className=" text-zinc-650 dark:text-zinc-300 ml-0.5 font-medium">
                      {t('associate.priceOverride')}
                    </label>
                    <div className="relative mt-2">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">{getCurrencySymbol(currency)}</span>
                      <input
                        type="number"
                        step="0.01"
                        value={addon.priceOverride === null ? "" : addon.priceOverride}
                        onChange={(e) => handleUpdateValue(addon.productId, 'priceOverride', e.target.value)}
                        className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-md py-2 pl-8 pr-3 text-zinc-900 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-zinc-500/10 transition-all"
                        placeholder={basePrice ? `${t('associate.priceOverridePlaceholder')}: ${basePrice}` : "0.00"}
                      />
                    </div>
                  </div>

                  {/* Seat Addon Switch (Professional Toggle Switch) */}
                  <div className="flex items-center justify-between pt-4 px-1 border-t border-zinc-150/40 dark:border-zinc-800/50 mt-2">
                    <label htmlFor={`isSeatAddon-${addon.productId}`} className=" text-zinc-600 dark:text-zinc-500 cursor-pointer select-none pr-4">
                      <span className=" text-zinc-900 dark:text-zinc-200 block">{t('associate.isSeatAddon')}</span>
                      <span className="block text-zinc-600 dark:text-zinc-400 mt-1">{t('associate.isSeatAddonDesc')}</span>
                    </label>
                    <button
                      type="button"
                      id={`isSeatAddon-${addon.productId}`}
                      onClick={() => handleUpdateValue(addon.productId, 'isSeatAddon', !addon.isSeatAddon)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${addon.isSeatAddon ? 'bg-zinc-900 dark:bg-zinc-200' : 'bg-zinc-200 dark:bg-zinc-800'}`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white dark:bg-zinc-950 shadow ring-0 transition duration-200 ease-in-out ${addon.isSeatAddon ? 'translate-x-4' : 'translate-x-0'}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {localAddons.length === 0 && (
            <div className="py-12 text-center space-y-3 border-2 border-dashed border-zinc-100 dark:border-zinc-800/50 rounded-lg">
              <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center mx-auto text-zinc-300">
                <Layers className="w-5 h-5" />
              </div>
              <p className=" text-zinc-400">{t('associate.noAddonsAttached')}</p>
            </div>
          )}
        </div>
      </div>
    </SideModal>
  );
}
