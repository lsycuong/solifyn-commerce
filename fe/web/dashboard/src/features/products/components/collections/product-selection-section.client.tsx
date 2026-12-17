"use client";

import { Package, ChevronDown, Trash2, Plus, Minus, Search, Key, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { Select } from "@/components/ui/Select";

interface ProductSelectionSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  products: any[];
  t: any;
  user: any;
  setShowBrandError: (show: boolean) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  uniqueBrands: { id: string; name: string }[];
  errors?: Record<string, string>;
}

export function ProductSelectionSection({
  form,
  setForm,
  isOpen,
  onToggle,
  products,
  t,
  user,
  setShowBrandError,
  selectedBrand,
  setSelectedBrand,
  uniqueBrands,
  errors = {}
}: ProductSelectionSectionProps) {

  const addProduct = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // 1. Check Brand consistency in Live Mode
    if (user?.isLive && form.products.length > 0) {
      const firstProdId = form.products[0].id;
      const firstProd = products.find(p => p.id === firstProdId);
      if (firstProd && (firstProd.brandId || "no_brand") !== (product.brandId || "no_brand")) {
        setShowBrandError(true);
        return;
      }
    }

    if (!form.products.some((p: any) => p.id === productId)) {
      setForm({
        ...form,
        products: [...form.products, { id: productId, quantity: 1 }]
      });
    }
  };

  const removeProduct = (productId: string) => {
    setForm({
      ...form,
      products: form.products.filter((p: any) => p.id !== productId)
    });
  };

  const toggleProductActive = (pid: string, currentQty: number) => {
    const newQty = currentQty > 0 ? 0 : 1;
    setForm({
      ...form,
      products: form.products.map((p: any) => p.id === pid ? { ...p, quantity: newQty } : p)
    });
  };

  const updateProductQuantity = (productId: string, newQty: number | string) => {
    const qty = typeof newQty === "number" ? Math.max(1, newQty) : newQty;
    setForm({
      ...form,
      products: form.products.map((p: any) =>
        p.id === productId ? { ...p, quantity: qty } : p
      )
    });
  };

  const availableOptions = useMemo(() => {
    return products
      .filter(p => {
        const prodBrandId = p.brandId || "no_brand";
        const matchesBrand = prodBrandId === selectedBrand;
        const isNotSelected = !form.products.some((fp: any) => fp.id === p.id);
        return matchesBrand && isNotSelected;
      })
      .map(p => ({
        value: p.id,
        label: (
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <div className=" truncate">{p.name}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="text-zinc-600 dark:text-zinc-300">{p.price} {p.currency}</div>
                {p.hasLicenseKey && (
                  <div className="flex items-center gap-0.5 px-1 py-0 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-md   border border-blue-100 dark:border-blue-800/30">
                    <Key className="w-2.5 h-2.5" />
                  </div>
                )}
                {(p.fileUrl || (Array.isArray(p.files) && p.files.length > 0)) && (
                  <div className="flex items-center gap-0.5 px-1 py-0 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-md   border border-amber-100 dark:border-amber-800/30">
                    <FileText className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>
            </div>
          </div>
        ),
        searchLabel: p.name
      }));
  }, [products, selectedBrand, form.products]);

  return (
    <section className="border-b border-zinc-200 dark:border-zinc-800 last:border-0">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-5 flex items-center justify-between hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors group text-left"
      >
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${errors.products
            ? 'bg-red-50 dark:bg-red-900/20 text-red-500'
            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200'
            }`}>
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className=" text-zinc-900 dark:text-zinc-200 tracking-tight flex items-center gap-1">
              {t('sections.products')}
              <span className="text-red-500 ml-0.5">*</span>
            </h3>
            <p className={`${errors.products ? 'text-red-500' : 'text-zinc-600 dark:text-zinc-300 dark:text-zinc-400'
              }`}>
              {errors.products
                ? errors.products
                : t('fields.count_simple', { count: form.products.length })}
            </p>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-zinc-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-visible"
          >
            <div className="px-6 pb-8 pt-2 space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className=" text-zinc-700 dark:text-zinc-300 ml-1">
                      {t('fields.selectBrand')}
                    </label>
                    <Select
                      options={uniqueBrands.map(b => ({ value: b.id, label: b.name }))}
                      value={selectedBrand}
                      onChange={(val) => {
                        setSelectedBrand(val);
                      }}
                      className="mt-3"
                      placeholder={t('fields.chooseBrand')}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className=" text-zinc-700 dark:text-zinc-300 ml-1">
                      {t('fields.addProduct')} <span className="text-red-500">*</span>
                    </label>
                    <Select
                      options={availableOptions}
                      value=""
                      onChange={addProduct}
                      className="mt-3"
                      placeholder={t('fields.searchProduct')}
                      prefixIcon={<Search className="w-4 h-4" />}
                    />
                  </div>
                </div>
              </div>

              {/* Selected Products List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between ml-1">
                  <label className=" text-zinc-700 dark:text-zinc-300">
                    {t('fields.addedProducts', { count: form.products.length })}
                  </label>
                </div>
                <div className="grid grid-cols-1 mt-3 gap-3">
                  {form.products.map((fp: any) => {
                    const p = products.find(prod => prod.id === fp.id);
                    if (!p) return null;

                    return (
                      <div
                        key={p.id}
                        className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-4 flex-1">

                          <div className="min-w-0">
                            <p className="text-zinc-900 dark:text-zinc-200 truncate tracking-tight">{p.name}</p>
                            <div className="flex items-center gap-3 mt-0.5">
                              <p className="text-zinc-600 dark:text-zinc-300 ">{p.price} {p.currency}</p>
                              {p.hasLicenseKey && (
                                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-md   border border-blue-100 dark:border-blue-800/30">
                                  <Key className="w-2.5 h-2.5" /> License
                                </div>
                              )}
                              {(p.fileUrl || (Array.isArray(p.files) && p.files.length > 0)) && (
                                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-md   border border-amber-100 dark:border-amber-800/30">
                                  <FileText className="w-2.5 h-2.5" /> Files
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          {/* Quantity Selector */}
                          {fp.quantity > 0 && (
                            <div className="flex items-center gap-2 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 bg-zinc-50/50 dark:bg-zinc-900/30 focus-within:ring-1 focus-within:ring-zinc-400 dark:focus-within:ring-zinc-500 transition-all">
                              <button
                                type="button"
                                onClick={() => updateProductQuantity(p.id, Number(fp.quantity) - 1)}
                                disabled={Number(fp.quantity) <= 1}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-90"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                type="number"
                                min="1"
                                value={fp.quantity === "" ? "" : fp.quantity}
                                onChange={(e) => {
                                  const rawValue = e.target.value;
                                  if (rawValue === "") {
                                    updateProductQuantity(p.id, "");
                                  } else {
                                    const val = parseInt(rawValue, 10);
                                    updateProductQuantity(p.id, isNaN(val) ? 1 : val);
                                  }
                                }}
                                onBlur={() => {
                                  if (fp.quantity === "" || isNaN(parseInt(fp.quantity, 10)) || parseInt(fp.quantity, 10) < 1) {
                                    updateProductQuantity(p.id, 1);
                                  }
                                }}
                                onFocus={(e) => e.target.select()}
                                className="w-10 text-center text-zinc-900 dark:text-zinc-200 bg-transparent border-0 focus:outline-none focus:ring-0 p-0 m-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => updateProductQuantity(p.id, Number(fp.quantity) + 1)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all active:scale-90"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          <div className="flex items-center gap-3">
                            <span className={` transition-colors ${fp.quantity > 0 ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400'}`}>
                              {fp.quantity > 0 ? 'Visible' : 'Hidden'}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleProductActive(p.id, fp.quantity)}
                              className={`
                                w-10 h-5 rounded-full p-1 transition-all duration-300 relative
                                ${fp.quantity > 0 ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-800'}
                              `}
                            >
                              <div className={`
                                w-3 h-3 rounded-full bg-white  transition-all duration-300 transform
                                ${fp.quantity > 0 ? 'translate-x-5' : 'translate-x-0'}
                              `} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeProduct(p.id)}
                            className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {form.products.length === 0 && (
                    <div className={`py-8 text-center border-2 border-dashed rounded-2xl transition-colors ${errors.products
                      ? 'border-red-300 dark:border-red-800 bg-red-50/30 dark:bg-red-900/10'
                      : 'border-zinc-100 dark:border-zinc-800/50'
                      }`}>
                      <p className={errors.products ? 'text-red-500 ' : 'text-zinc-600 dark:text-zinc-300'}>
                        {errors.products || t('fields.noProducts')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
