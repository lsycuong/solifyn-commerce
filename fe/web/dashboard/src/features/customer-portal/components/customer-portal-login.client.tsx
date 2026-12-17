"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Clock, Send, KeyRound, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
    expiredToken?: string;
    businessId?: string;
    forceSandbox?: boolean;
}

export function CustomerPortalLogin({ expiredToken, businessId, forceSandbox }: Props) {
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [step, setStep] = useState<"email" | "otp">("email");
    const [loading, setLoading] = useState(false);

    const testBaseUrl = process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000';

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error("Please enter your email address");
            return;
        }

        setLoading(true);
        try {
            await apiFetch("/customers/customer-portal/login-request", {
                method: "POST",
                isPublic: true,
                ...(forceSandbox ? { baseUrl: testBaseUrl } : {}),
                body: {
                    email,
                    token: expiredToken,
                    businessId,
                },
            });
            toast.success("OTP verification code has been sent to your email.");
            setStep("otp");
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to send verification code. Please check your email or contact support.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!code) {
            toast.error("Please enter the verification code");
            return;
        }

        setLoading(true);
        try {
            const res = await apiFetch("/customers/customer-portal/login-verify", {
                method: "POST",
                isPublic: true,
                ...(forceSandbox ? { baseUrl: testBaseUrl } : {}),
                body: {
                    email,
                    code,
                    token: expiredToken,
                    businessId,
                },
            }) as { token: string; expiresAt: string };

            toast.success("Successfully authenticated!");
            // Redirect to the new valid portal link
            if (typeof window !== "undefined") {
                const targetUrl = forceSandbox 
                    ? `/customer-portal/test/${res.token}` 
                    : `/customer-portal/${res.token}`;
                window.location.href = targetUrl;
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Invalid or expired verification code.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#08080a] px-4 font-sans select-none overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-[120px] pointer-events-none" />

            <div className="relative max-w-md w-full backdrop-blur-xl bg-white/70 dark:bg-zinc-950/70 border border-zinc-200/60 dark:border-zinc-800/50 rounded-2xl p-8 lg:p-10 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.04)] dark:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.6)] z-10">
                <div className="text-center mb-8">
                    <div className="relative w-12 h-12 rounded-xl bg-zinc-950 dark:bg-white flex items-center justify-center mx-auto mb-6 text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_20px_rgba(255,255,255,0.1)]">
                        <AnimatePresence mode="wait">
                            {step === "email" ? (
                                <motion.div
                                    key="email-icon"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.8, opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <Clock className="w-5 h-5" />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="otp-icon"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.8, opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <KeyRound className="w-5 h-5" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.2 }}
                        >
                            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-200 tracking-tight">
                                {step === "email" ? "Portal Access Expired" : "Enter Verification Code"}
                            </h1>
                            <p className="text-zinc-400 dark:text-zinc-500 mt-2.5 text-xs max-w-sm mx-auto leading-relaxed">
                                {step === "email"
                                    ? "Your secure billing portal access token has expired. Enter your email to receive a new one-time passcode."
                                    : `We have sent a 6-digit confirmation code to ${email}.`}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <AnimatePresence mode="wait">
                    {step === "email" ? (
                        <motion.form
                            key="email-form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            onSubmit={handleSendOtp}
                            className="space-y-5"
                        >
                            <div>
                                <label htmlFor="email" className="block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                                    className="w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800/80 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:ring-indigo-400/20 dark:focus:border-indigo-400 transition-all duration-200 text-sm"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 rounded-xl font-medium transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_12px_rgba(255,255,255,0.05)] cursor-pointer text-sm"
                            >
                                {loading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <>
                                        Send Passcode
                                        <Send className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        </motion.form>
                    ) : (
                        <motion.form
                            key="otp-form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            onSubmit={handleVerifyOtp}
                            className="space-y-5"
                        >
                            <div>
                                <label htmlFor="code" className="block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
                                    Verification Passcode
                                </label>
                                <input
                                    id="code"
                                    type="text"
                                    maxLength={6}
                                    placeholder="000000"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    disabled={loading}
                                    className="w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800/80 rounded-xl text-center text-2xl font-bold tracking-[0.4em] text-zinc-900 dark:text-zinc-100 placeholder-zinc-200 dark:placeholder-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:ring-indigo-400/20 dark:focus:border-indigo-400 transition-all duration-200"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 rounded-xl font-medium transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_12px_rgba(255,255,255,0.05)] cursor-pointer text-sm"
                                >
                                    {loading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            Verify & Access Portal
                                            <ArrowRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep("email")}
                                    disabled={loading}
                                    className="w-full py-2 text-zinc-400 hover:text-zinc-650 dark:text-zinc-500 dark:hover:text-zinc-300 text-xs transition-all cursor-pointer font-medium"
                                >
                                    Back to Email
                                </button>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
