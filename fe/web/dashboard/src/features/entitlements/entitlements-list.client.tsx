"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { HelpCircle } from "lucide-react";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { SalesService } from "@/features/sales/services/sales.service";
import { ICustomer } from "@/features/sales/types/customer";
import { EntitlementSidebar } from "./entitlement-sidebar.client";
import { EntitlementDetails } from "./entitlement-details.client";
import { EntitlementFormModal } from "./entitlement-form-modal.client";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { cn } from "@/lib/utils";

interface EntitlementsListClientProps {
  initialEntitlements: any[];
  initialProducts: any[];
  initialCustomers: ICustomer[];
  locale: string;
}

export function EntitlementsListClient({
  initialEntitlements,
  initialProducts,
  initialCustomers,
  locale,
}: EntitlementsListClientProps) {
  const t = useTranslations("Licenses");
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(initialEntitlements[0]?.id || null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingData, setEditingData] = useState<any | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Queries
  const { data: entitlements = initialEntitlements } = useQuery({
    queryKey: ["sales", "independent-entitlements"],
    queryFn: () => SalesService.getIndependentEntitlements(),
    initialData: initialEntitlements,
  });

  const { data: products = initialProducts } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { apiFetch } = await import("@/lib/api");
      const res = await apiFetch("/products");
      return Array.isArray(res) ? res : [];
    },
    initialData: initialProducts,
  });

  const { data: customers = initialCustomers } = useQuery({
    queryKey: ["sales", "customers"],
    queryFn: async () => {
      const res = await SalesService.getCustomers();
      return res.items || [];
    },
    initialData: initialCustomers,
  });

  // Mutations
  const saveMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingData) {
        return SalesService.updateIndependentEntitlement(editingData.id, payload);
      } else {
        return SalesService.createIndependentEntitlement(payload);
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["sales", "independent-entitlements"] });
      toast.success(editingData ? "Entitlement updated successfully." : "Entitlement created successfully.");
      setIsFormOpen(false);
      setEditingData(null);
      if (!editingData && saved?.id) {
        setSelectedId(saved.id);
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save entitlement.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return SalesService.deleteIndependentEntitlement(id);
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["sales", "independent-entitlements"] });
      toast.success("Entitlement archived successfully.");
      if (selectedId === deletedId) {
        setSelectedId(null);
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete entitlement.");
    },
  });

  const handleSave = (payload: any) => {
    saveMutation.mutate(payload);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  // Convert schema response mapping for sidebar display
  const sidebarItems = entitlements.map((item) => ({
    id: item.id,
    name: item.name,
    type: item.type as any,
    status: item.status as any,
    grantsCount: item._count?.grants || item.grantsCount || 0,
  }));

  return (
    <LiveModeGuard>
      <div className="space-y-6 pb-20 pt-6">
        {/* Split screen layout */}
        <div className="flex flex-col md:flex-row gap-6 h-auto md:h-[calc(100vh-150px)] md:min-h-[550px]">
          <EntitlementSidebar
            entitlements={sidebarItems}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onAdd={() => {
              setEditingData(null);
              setIsFormOpen(true);
            }}
            className={selectedId ? "hidden md:flex" : "flex"}
          />

          <div className={cn("flex-1 h-[550px] md:h-full border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden flex flex-col bg-white dark:bg-zinc-200/[0.01]", !selectedId && "hidden md:flex")}>
            {selectedId ? (
              <EntitlementDetails
                selectedId={selectedId}
                customers={customers}
                onEdit={(ent) => {
                  setEditingData(ent);
                  setIsFormOpen(true);
                }}
                onDelete={handleDelete}
                onBack={() => setSelectedId(null)}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <HelpCircle className="w-10 h-10 text-zinc-300 dark:text-zinc-700 stroke-[1.5] mb-3" />
                <h3 className="text-sm text-zinc-900 dark:text-zinc-200">{t("noEntitlements") || "No Entitlement Selected"}</h3>
                <p className="text-xs text-zinc-500 max-w-sm mt-1">
                  Select an entitlement from the left sidebar or create a new one to manage access.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Form Modal */}
        <EntitlementFormModal
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingData(null);
          }}
          onSave={handleSave}
          initialData={editingData}
          products={products}
        />

        <ConfirmModal
          isOpen={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={() => {
            if (deleteId) {
              deleteMutation.mutate(deleteId);
              setDeleteId(null);
            }
          }}
          title={t("archiveTitle") || "Archive Entitlement"}
          description={t("archiveConfirmDesc") || "Are you sure you want to archive this entitlement? Linked products will no longer provision this access."}
          confirmText={t("archive") || "Archive"}
          cancelText={t("cancel") || "Cancel"}
          isDestructive
          isLoading={deleteMutation.isPending}
        />
      </div>
    </LiveModeGuard>
  );
}
