"use client";

import { ChevronLeft } from "lucide-react";

export default function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 lg:dark:bg-[#1A1A1A] text-zinc-900 dark:text-zinc-200 font-sans flex justify-center transition-colors duration-300">
      <div className="w-full flex flex-col lg:flex-row min-h-screen">

        {/* Left Column: Store info & Order summary skeleton */}
        <div className="w-full lg:w-[50%] py-6 lg:py-8 xl:py-12 lg:px-6 xl:px-16 flex flex-col lg:min-h-screen relative z-40 lg:border-r border-zinc-100 dark:border-zinc-900/50">
          <div className="max-w-xl mx-auto lg:mr-0 lg:ml-auto w-full px-9.5 lg:px-0">

            {/* Header: Back Button & Store Name */}
            <div className="flex items-center justify-between mb-8 lg:mb-12 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-full text-zinc-300 dark:text-zinc-700 -ml-2">
                  <ChevronLeft className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
                  <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded" />
                </div>
              </div>
              <div className="h-9 w-20 bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
            </div>

            {/* Product Summary Shimmer */}
            <div className="space-y-6 lg:space-y-8 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1 pt-1">
                  <div className="h-5 w-48 bg-zinc-200 dark:bg-zinc-800 rounded" />
                  <div className="h-4 w-24 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                </div>
                <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded self-start pt-1" />
              </div>

              {/* Separator line */}
              <div className="h-px bg-zinc-100 dark:bg-zinc-900" />

              {/* Addons Section Skeleton */}
              <div className="space-y-3">
                <div className="h-4 w-36 bg-zinc-200 dark:bg-zinc-800 rounded" />
                <div className="space-y-2.5">
                  <div className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-900/60 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
                      <div className="space-y-1.5">
                        <div className="h-4 w-28 bg-zinc-200 dark:bg-zinc-800 rounded" />
                        <div className="h-3.5 w-20 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                      </div>
                    </div>
                    <div className="h-8 w-8 bg-zinc-100 dark:bg-zinc-800 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Separator line */}
              <div className="h-px bg-zinc-100 dark:bg-zinc-900" />

              {/* Discount / Coupon Block */}
              <div className="flex gap-2">
                <div className="h-11 flex-1 bg-zinc-100 dark:bg-zinc-800/40 rounded-xl border border-zinc-100 dark:border-zinc-900" />
                <div className="h-11 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
              </div>

              {/* Pricing breakdown skeleton */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between">
                  <div className="h-4 w-16 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                  <div className="h-4 w-12 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                </div>
                <div className="flex justify-between">
                  <div className="h-4 w-20 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                  <div className="h-4 w-16 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                </div>
                <div className="h-px bg-zinc-100 dark:bg-zinc-900 my-1" />
                <div className="flex justify-between pt-1">
                  <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
                  <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800 rounded" />
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: Checkout form skeleton */}
        <div className="w-full lg:w-[50%] pb-10 lg:pb-6 p-6 lg:px-12 xl:px-16 bg-white dark:bg-zinc-950 lg:bg-white lg:dark:bg-zinc-950 flex justify-center items-start lg:min-h-screen z-30 shadow-none lg:shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.05)] dark:lg:shadow-[-10px_0_20px_-10px_rgba(0,0,0,0.8)]">
          <div className="w-full max-w-xl lg:mr-auto relative lg:px-6 animate-pulse">

            {/* Live/Test mode flag placeholder */}
            <div className="h-6 w-24 bg-zinc-100 dark:bg-zinc-800/60 rounded-full lg:mt-10 mb-14" />

            {/* Email input field skeleton */}
            <div className="space-y-2 mb-8">
              <div className="h-4 w-28 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="h-12 w-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-900 rounded-xl" />
            </div>

            {/* Payment Method / Cards layout skeleton */}
            <div className="space-y-4">
              <div className="h-4 w-36 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="p-6 rounded-2xl border border-zinc-100 dark:border-zinc-900/60 space-y-6">

                {/* Card Number */}
                <div className="space-y-2">
                  <div className="h-3.5 w-24 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                  <div className="h-11 w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-900 rounded-lg" />
                </div>

                {/* Expiry & CVV */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="h-3.5 w-16 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                    <div className="h-11 w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-900 rounded-lg" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3.5 w-12 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                    <div className="h-11 w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-900 rounded-lg" />
                  </div>
                </div>

                {/* Cardholder Name */}
                <div className="space-y-2">
                  <div className="h-3.5 w-32 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
                  <div className="h-11 w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-900 rounded-lg" />
                </div>
              </div>
            </div>

            {/* Primary Action Button Shimmer */}
            <div className="h-12 w-full bg-zinc-900 dark:bg-zinc-200 rounded-xl mt-8 flex items-center justify-center">
              <div className="h-4 w-32 bg-zinc-800 dark:bg-zinc-400 rounded" />
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
