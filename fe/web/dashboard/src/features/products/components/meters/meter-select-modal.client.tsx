"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, Check, Loader2, Gauge, Trash2, ChevronDown, AlertCircle, Info } from "lucide-react";
import { SideModal } from "@/components/ui/SideModal";
import { fetchMeters } from "../../services/meter.service";
import { Meter } from "../../types/meter";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrencySymbol } from "@/lib/currencies";

interface MeterSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  productMeters: any[];
  onUpdate: (productMeters: any[]) => void;
  currency: string;
}

export function MeterSelectModal({
  isOpen,
  onClose,
  productMeters,
  onUpdate,
  currency,
}: MeterSelectModalProps) {
  const t = useTranslations('products');
  const [meters, setMeters] = useState<Meter[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [openUnitMenuId, setOpenUnitMenuId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const unitMenuRef = useRef<HTMLDivElement>(null);

  const [localMeters, setLocalMeters] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadMeters();
      // Initialize with billingUnits = 1000 by default for display
      const initialized = productMeters.map(pm => ({
        ...pm,
        billingUnits: 1000 // UI only default
      }));
      setLocalMeters(JSON.parse(JSON.stringify(initialized)));
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
      if (unitMenuRef.current && !unitMenuRef.current.contains(event.target as Node)) {
        setOpenUnitMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadMeters = async () => {
    setLoading(true);
    try {
      const data = await fetchMeters("active");
      setMeters(data);
    } catch (error) {
      console.error("Failed to fetch meters:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMeter = (meter: Meter) => {
    if (localMeters.length >= 50) return;
    if (localMeters.find(pm => pm.meterId === meter.id)) return;

    setLocalMeters([
      ...localMeters,
      {
        meterId: meter.id,
        meter,
        pricePerUnit: "",
        freeThreshold: 0,
        billingUnits: 1000 // UI only default
      }
    ]);
    setShowDropdown(false);
  };

  const handleRemoveMeter = (meterId: string) => {
    setLocalMeters(localMeters.filter(pm => pm.meterId !== meterId));
    const newErrors = { ...errors };
    delete newErrors[`${meterId}-price`];
    delete newErrors[`${meterId}-units`];
    setErrors(newErrors);
  };

  const handleUpdateValue = (meterId: string, field: string, value: any) => {
    // Keep raw value to allow typing decimals like '0.01' without eager truncation
    setLocalMeters(localMeters.map(pm =>
      pm.meterId === meterId ? { ...pm, [field]: value } : pm
    ));

    if (value !== "" && value !== undefined) {
      const errorKey = field === 'pricePerUnit' ? `${meterId}-price` : field === 'billingUnits' ? `${meterId}-units` : null;
      if (errorKey && errors[errorKey]) {
        const newErrors = { ...errors };
        delete newErrors[errorKey];
        setErrors(newErrors);
      }
    }
  };

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    let hasError = false;

    localMeters.forEach(pm => {
      if (pm.pricePerUnit === "" || pm.pricePerUnit === undefined) {
        newErrors[`${pm.meterId}-price`] = "Required";
        hasError = true;
      } else if (Number(pm.pricePerUnit) <= 0) {
        newErrors[`${pm.meterId}-price`] = "> 0 required";
        hasError = true;
      }
    });

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    // Strip billingUnits before sending to parent (so it doesn't reach backend)
    const dataToSave = localMeters.map(({ billingUnits, ...rest }) => rest);
    onUpdate(dataToSave);
    onClose();
  };

  // Logic to detect changes WITHOUT considering billingUnits
  const hasChanges = (() => {
    const stripUnits = (list: any[]) => list.map(({ billingUnits, ...rest }) => rest);
    return JSON.stringify(stripUnits(localMeters)) !== JSON.stringify(stripUnits(productMeters));
  })();

  const availableMeters = meters.filter(m => !localMeters.find(pm => pm.meterId === m.id));
  const unitOptions = [10, 100, 1000, 10000];

  return (
    <SideModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('meterModal.title') || "Associated Meters"}
      description={t('meterModal.desc') || "Configure how you charge for usage"}
      closeOnOutsideClick={!hasChanges}
      footer={
        <div className="space-y-4 w-full">
          {hasChanges && (
            <div className="flex items-center gap-2  text-amber-600 dark:text-amber-500 bg-amber-50/50 dark:bg-amber-500/10 p-2 rounded-lg border border-amber-100 dark:border-amber-500/20 animate-in fade-in slide-in-from-bottom-1">
              <Info className="w-3.5 h-3.5" />
              {t('meterModal.unsavedChanges') || "You have unsaved changes"}
            </div>
          )}
          <div className="flex items-center gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 rounded-lg  hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-zinc-200 dark:border-zinc-800"
            >
              {t('meterModal.cancel') || "Cancel"}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-[2] py-2 px-4 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg  hover:opacity-90 transition-opacity"
            >
              {t('meterModal.saveChanges') || "Save Changes"}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Create Button */}
        <button
          type="button"
          onClick={() => window.open("/products/meters/create", "_blank")}
          className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all "
        >
          <Plus className="w-4 h-4" />
          {t('meterModal.createNewMeter') || "Create new meter"}
        </button>

        {/* Selection Dropdown */}
        <div className="space-y-2">
          <label className=" text-zinc-900 dark:text-zinc-200 ml-1">
            {t('meterModal.addMeters') || "Add meters"}
          </label>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full flex mt-3 items-center justify-between px-3.5 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 transition-all"
            >
              <span className="">{t('meterModal.chooseMeter') || "Choose a meter..."}</span>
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
                    <div className="p-1 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-zinc-400" /></div>
                  ) : availableMeters.length > 0 ? (
                    <div className="p-1">
                      {availableMeters.map(meter => (
                        <button
                          key={meter.id}
                          type="button"
                          onClick={() => handleAddMeter(meter)}
                          className="w-full rounded-md flex items-center gap-3 px-3.5 py-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-left transition-colors"
                        >
                          <Gauge className="w-4 h-4 text-zinc-400" />
                          <div>
                            <p className=" text-zinc-900 dark:text-zinc-200">{meter.name}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-xs text-zinc-600 dark:text-zinc-300  italic">{t('meterModal.noAvailableMeters') || "No available meters"}</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Meters List */}
        <div className="space-y-4">
          {localMeters.map((pm) => (
            <div key={pm.meterId} className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-4 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Gauge className="w-4 h-4 text-zinc-400" />
                  <h4 className=" text-zinc-900 dark:text-zinc-200">{pm.meter?.name || 'Meter'}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveMeter(pm.meterId)}
                  className="p-1 text-zinc-400 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Free Threshold */}
                <div className="space-y-1.5">
                  <label className="text-xs  text-zinc-600 dark:text-zinc-300 ml-0.5">
                    {t('meterModal.freeThreshold') || "Free threshold"}
                  </label>
                  <input
                    type="number"
                    value={pm.freeThreshold}
                    onChange={(e) => handleUpdateValue(pm.meterId, 'freeThreshold', e.target.value)}
                    className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-md py-2 px-3  text-zinc-900 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-zinc-500/10 transition-all"
                    placeholder="0"
                  />
                </div>

                {/* Price per unit */}
                <div className="space-y-1.5">
                  <label className="text-xs  text-zinc-600 dark:text-zinc-300 ml-0.5">
                    {t('meterModal.pricePerUnit') || "Price per unit"}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs  text-zinc-400">{getCurrencySymbol(currency)}</span>
                    <input
                      type="number"
                      step="0.0001"
                      min="0.0001"
                      value={pm.pricePerUnit}
                      onChange={(e) => handleUpdateValue(pm.meterId, 'pricePerUnit', e.target.value)}
                      className={`w-full bg-transparent border ${errors[`${pm.meterId}-price`] ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-md py-2 pl-6 pr-3  text-zinc-900 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-zinc-500/10 transition-all`}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              {/* Billing Info Sentence (Visual Helper Only) */}
              <div className="space-y-1">
                <div className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 flex flex-wrap items-center gap-1.5 transition-all">
                  <span>{t('meterModal.chargeLabel') || "Customer will be charged"}</span>
                  <span className="text-zinc-900 dark:text-zinc-200 ">
                    {getCurrencySymbol(currency)} {Number(pm.pricePerUnit || 0) * Number(pm.billingUnits || 0)}
                  </span>
                  <span>{t('meterModal.for') || "for"}</span>

                  {/* Custom Dropdown for Units (Visual Helper) */}
                  <div className="relative" ref={pm.meterId === openUnitMenuId ? unitMenuRef : null}>
                    <button
                      type="button"
                      onClick={() => setOpenUnitMenuId(openUnitMenuId === pm.meterId ? null : pm.meterId)}
                      className="flex items-center gap-1 px-1.5 py-0.5 border border-zinc-200 dark:border-zinc-700 rounded-md text-zinc-900 dark:text-zinc-200  hover:border-zinc-400 transition-all"
                    >
                      {pm.billingUnits || 1000}
                      <ChevronDown className="w-3 h-3 text-zinc-400" />
                    </button>

                    <AnimatePresence>
                      {openUnitMenuId === pm.meterId && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          className="absolute z-[60] p-1 left-0 mt-1 w-24 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden"
                        >
                          {unitOptions.map(option => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                handleUpdateValue(pm.meterId, 'billingUnits', option.toString());
                                setOpenUnitMenuId(null);
                              }}
                              className="w-full px-3 py-2 rounded-md  text-left text-xs text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors flex items-center justify-between"
                            >
                              {option}
                              {Number(pm.billingUnits) === option && <Check className="w-3 h-3 text-zinc-900 dark:text-zinc-200" />}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <span className="text-zinc-400 lowercase">{t('meterModal.units') || "units"}</span>
                </div>
              </div>
            </div>
          ))}
          {localMeters.length === 0 && (
            <div className="py-12 text-center space-y-3 border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-lg">
              <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center mx-auto text-zinc-300">
                <Gauge className="w-5 h-5" />
              </div>
              <p className="text-xs text-zinc-400 ">{t('meterModal.noMetersAssociated') || "No meters associated. Add one to get started."}</p>
            </div>
          )}
        </div>
      </div>
    </SideModal>
  );
}
