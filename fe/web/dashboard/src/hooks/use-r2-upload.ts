"use client";

import { useState } from "react";
import { toast } from "sonner";

export interface UploadedFile {
    name: string;
    size: string;
    progress: number; // 0 = uploading, 100 = done, -1 = error
    url?: string;
    error?: string;
}

export type UploadMode = "portal" | "merchant";

const API_URL_LIVE = process.env.NEXT_PUBLIC_API_URL_LIVE || "http://localhost:8000";
const API_URL_TEST = process.env.NEXT_PUBLIC_API_URL_TEST || "http://localhost:8001";

function getClientCookie(name: string): string | undefined {
    if (typeof document === "undefined") return undefined;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift();
    return localStorage.getItem(name) ?? undefined;
}

/**
 * useR2Upload – uploads files to Cloudflare R2 via the backend.
 *
 * - Portal mode  → POST /customers/customer-portal/upload-evidence  (requires `token`)
 * - Merchant mode → POST /refund-requests/upload-evidence  (uses dashboard JWT cookie)
 */
export function useR2Upload(mode: UploadMode, portalToken?: string) {
    const [files, setFiles] = useState<UploadedFile[]>([]);

    const removeFile = (index: number) =>
        setFiles(prev => prev.filter((_, i) => i !== index));

    const reset = () => setFiles([]);

    const uploadedUrls = (): string[] =>
        files.filter(f => f.progress === 100 && f.url).map(f => f.url!);

    const isUploading = files.some(f => f.progress > 0 && f.progress < 100);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const selected = Array.from(e.target.files);
        e.target.value = ""; // allow re-selecting same file

        for (const file of selected) {
            const sizeStr = (file.size / (1024 * 1024)).toFixed(2) + " MB";
            const entry: UploadedFile = { name: file.name, size: sizeStr, progress: 0 };

            setFiles(prev => [...prev, entry]);

            try {
                const formData = new FormData();
                formData.append("file", file);

                let endpoint = "";
                const headers: Record<string, string> = {};

                if (mode === "portal") {
                    if (!portalToken) throw new Error("Portal token is required");
                    formData.append("token", portalToken);
                    endpoint = "/customers/customer-portal/upload-evidence";
                } else {
                    // Merchant mode – read auth from cookies (same pattern as apiFetch)
                    const isLive = getClientCookie("solifyn_is_live") !== "false";
                    const token = getClientCookie(isLive ? "solifyn_token_live" : "solifyn_token_test");
                    const businessId = getClientCookie(isLive ? "solifyn_active_business_id_live" : "solifyn_active_business_id_test");

                    if (token) headers["Authorization"] = `Bearer ${token}`;
                    if (businessId) headers["x-business-id"] = businessId;

                    const BASE = (isLive ? API_URL_LIVE : API_URL_TEST).replace(/\/$/, "");
                    const baseUrl = BASE.endsWith("/v1") ? BASE : `${BASE}/v1`;

                    const res = await fetch(`${baseUrl}/refund-requests/upload-evidence`, {
                        method: "POST",
                        credentials: "include",
                        headers,
                        body: formData,
                    });

                    if (!res.ok) {
                        const err = await res.json().catch(() => ({ message: "Upload failed" }));
                        throw new Error(err.message || "Upload failed");
                    }

                    const { url } = await res.json() as { url: string };
                    setFiles(prev =>
                        prev.map((f, i) =>
                            f.name === entry.name && f.progress === 0
                                ? { ...f, progress: 100, url }
                                : f
                        )
                    );
                    continue; // merchant upload done
                }

                // Portal upload
                const isLive = getClientCookie("solifyn_is_live") !== "false";
                const BASE = (isLive ? API_URL_LIVE : API_URL_TEST).replace(/\/$/, "");
                const baseUrl = BASE.endsWith("/v1") ? BASE : `${BASE}/v1`;

                const res = await fetch(`${baseUrl}${endpoint}`, {
                    method: "POST",
                    credentials: "include",
                    headers,
                    body: formData,
                });

                if (!res.ok) {
                    const err = await res.json().catch(() => ({ message: "Upload failed" }));
                    throw new Error(err.message || "Upload failed");
                }

                const { url } = await res.json() as { url: string };
                setFiles(prev =>
                    prev.map(f =>
                        f.name === entry.name && f.progress === 0
                            ? { ...f, progress: 100, url }
                            : f
                    )
                );
            } catch (err: any) {
                console.error("Upload error:", err);
                toast.error(`Failed to upload ${file.name}: ${err.message}`);
                setFiles(prev =>
                    prev.map(f =>
                        f.name === entry.name && f.progress === 0
                            ? { ...f, progress: -1, error: err.message }
                            : f
                    )
                );
            }
        }
    };

    return { files, handleFileChange, removeFile, reset, uploadedUrls, isUploading };
}
