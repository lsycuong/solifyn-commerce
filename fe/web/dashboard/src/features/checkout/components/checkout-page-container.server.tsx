import { notFound } from "next/navigation";
import { headers } from "next/headers";
import CheckoutButton from "./checkout-button.client";
import CheckoutFooter from "./checkout-footer.client";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import CurrencySelector from "./currency-selector.client";
import OrderSummary from "./order-summary.client";
import CollectionOrderSummary from "./collection-order-summary.client";
import { PaymentBackButton } from "./payment-back-button.client";
import { getTranslations } from "next-intl/server";
import {
  getCheckoutItem,
  validateDiscount,
  fetchSessionStatus,
  fetchPricePreview,
  fetchCheckoutLink
} from "../services/checkout.server";
import { getCurrencyDivisor } from "@/lib/currencies";
import { getAvatarColors } from "@/components/layout/Sidebar/sidebar-constants";

async function convertCurrency(
  amount: number,
  from: string,
  to: string
): Promise<number> {
  const fromLower = from.toLowerCase();
  const toLower = to.toLowerCase();
  if (fromLower === toLower) return amount;

  try {
    const res = await fetch(
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${fromLower}.json`
    );
    if (!res.ok) return amount;

    const data = await res.json();
    const rate = data?.[fromLower]?.[toLower];
    if (!rate) return amount;

    return parseFloat((amount * rate).toFixed(2));
  } catch (error) {
    console.error('[CurrencyConversion Frontend] Error:', error);
    return amount;
  }
}

export async function CheckoutPageContainer({
  id,
  isTestRoute,
  searchParams
}: {
  id: string,
  isTestRoute: boolean,
  searchParams: Record<string, string>
}) {
  const t = await getTranslations('checkout.container');
  const {
    currency: currencyParam,
    discount: discountCode,
    cancel_url: cancelUrl,
    qty = '1',
    fn = '',
    em = '',
    co = '',
    st = '',
    ci = '',
    zi = '',
    al = '',
    sd = '1',
    price: priceParam = '',
    checkout_link: checkoutLinkId = '',
    selectedProduct: selectedProductIdParam = '',
    checkout_id: checkoutId = '',
    step = '',
    addons = ''
  } = searchParams;

  const headersList = await headers();
  const detectedCountry = headersList.get('cf-ipcountry') || headersList.get('x-vercel-ip-country') || '';

  const apiUrl = isTestRoute
    ? (process.env.NEXT_PUBLIC_API_URL_TEST || "http://localhost:8000")
    : (process.env.NEXT_PUBLIC_API_URL_LIVE || "http://localhost:8000");

  const result = await getCheckoutItem(id, apiUrl);

  if (!result || result.type === 'error') {
    notFound();
  }

  const { type, data: item } = result;

  const quantity = Math.max(1, parseInt(qty) || 1);
  const merchant = item?.merchant;
  const whopBizId = merchant?.whopId;
  const storeName = merchant?.storePage?.storeName || merchant?.storeName || "Official Store";

  let sessionData = null;
  let isCompleted = false;
  let isExpired = false;

  if (checkoutId) {
    sessionData = await fetchSessionStatus(checkoutId, apiUrl);
    if (sessionData) {
      if (['COMPLETED', 'SUCCEEDED', 'AVAILABLE', 'PAID'].includes(sessionData.status?.toUpperCase() || '')) {
        isCompleted = true;
      }
      if (sessionData.paymentId) {
        isCompleted = true;
      }
      if (sessionData.status === 'EXPIRED') {
        isExpired = true;
      }
    }
  }

  const parentProductForAddons = type === 'product'
    ? item
    : (((item as any)?.products || []).filter((p: any) => p.quantity > 0).find((p: any) => p.id === selectedProductIdParam) || ((item as any)?.products || []).filter((p: any) => p.quantity > 0)[0]);
  const addonsConfig = parentProductForAddons?.addons || [];

  // Resolve selected addons from URL parameter or existing checkout session
  const selectedAddons: { productId: string; quantity: number }[] = [];
  if (checkoutId && (sessionData as any)?.customFields) {
    let customFieldsObj = (sessionData as any).customFields;
    if (typeof customFieldsObj === 'string') {
      try {
        customFieldsObj = JSON.parse(customFieldsObj);
      } catch (e) {
        console.error('Failed to parse customFields in server container:', e);
      }
    }
    if (customFieldsObj?.selectedAddons) {
      selectedAddons.push(...customFieldsObj.selectedAddons);
    }
  } else if (addons) {
    addons.split(',').forEach((pair: string) => {
      const [addonId, qtyStr] = pair.split(':');
      if (addonId && qtyStr) {
        selectedAddons.push({
          productId: addonId,
          quantity: Math.max(0, parseInt(qtyStr) || 0)
        });
      }
    });
  } else {
    // Prefill with minQuantity if minQuantity > 0
    for (const config of addonsConfig) {
      if (config.minQuantity > 0) {
        selectedAddons.push({
          productId: config.productId,
          quantity: config.minQuantity
        });
      }
    }
  }

  const currency = currencyParam || (item as any)?.currency || 'usd';

  let subtotal = 0;
  let finalPrice = 0;
  let convertedPrice = 0;
  let convertedCurrency = currency.toUpperCase();
  let discountData = null;
  let discountAmount = 0;
  let unitPrice = 0;

  let selectedProduct: any = null;
  let addonItemsDetails: any[] = [];

  if (type === 'product') {
    selectedProduct = {
      ...item,
      price: Number(item.price),
      discount: item.discount ? Number(item.discount) : 0
    };
    const basePrice = Number(selectedProduct.price);
    unitPrice = basePrice;
    const productDiscountPercent = Number(selectedProduct.discount || 0) / 100; // e.g. 0.1 for 10%

    subtotal = basePrice * quantity;

    // Resolve details for selected addons
    for (const selected of selectedAddons) {
      const config = addonsConfig.find((a: any) => a.productId === selected.productId);
      if (config && selected.quantity > 0) {
        const addonRes = await getCheckoutItem(selected.productId, apiUrl);
        if (addonRes && addonRes.type === 'product') {
          const addonProd = addonRes.data;
          let addonPrice = config.priceOverride !== undefined && config.priceOverride !== null
            ? Number(config.priceOverride)
            : Number(addonProd.price);

          if (addonProd.currency && selectedProduct.currency && addonProd.currency.toLowerCase() !== selectedProduct.currency.toLowerCase()) {
            addonPrice = await convertCurrency(addonPrice, addonProd.currency, selectedProduct.currency);
          }

          let displayAddonPrice = addonPrice;
          if (selectedProduct.currency && selectedProduct.currency.toLowerCase() !== currency.toLowerCase()) {
            displayAddonPrice = await convertCurrency(addonPrice, selectedProduct.currency, currency);
          }

          subtotal += addonPrice * selected.quantity;
          addonItemsDetails.push({
            product: {
              ...addonProd,
              price: displayAddonPrice,
              currency: currency.toUpperCase(),
            },
            quantity: selected.quantity,
            unitPrice: displayAddonPrice,
          });
        }
      }
    }

    const productDiscountAmount = subtotal * (productDiscountPercent);
    discountAmount = productDiscountAmount;

    if (selectedProduct.payWhatYouWant && priceParam) {
      const customPrice = parseFloat(priceParam);
      if (!isNaN(customPrice) && customPrice >= basePrice) {
        subtotal = customPrice * quantity;
        discountAmount = 0;
      }
    }

    if (discountCode && item?.businessId) {
      const validation = await validateDiscount(item.businessId, discountCode, !isTestRoute, apiUrl);
      if (validation?.valid) {
        discountData = validation.discount;
        const priceAfterProductDiscount = subtotal - productDiscountAmount;

        if (discountData?.type === 'percentage') {
          discountAmount += priceAfterProductDiscount * (discountData.amount / 100);
        } else if (discountData) {
          const discountFloatInOrigCurrency = Number(discountData.amount);
          const discountFloat = await convertCurrency(
            discountFloatInOrigCurrency,
            discountData.currency || 'USD',
            selectedProduct.currency || 'USD'
          );
          discountAmount += discountFloat;
        }
      }
    }
    finalPrice = Math.max(0, subtotal - discountAmount);

    const totalOriginalValue = basePrice * quantity + addonItemsDetails.reduce((sum, a) => sum + a.unitPrice * a.quantity, 0);
    const totalDiscountAmount = totalOriginalValue - finalPrice;
    const totalDiscountPercent = totalOriginalValue > 0 ? (totalDiscountAmount / totalOriginalValue) * 100 : 0;

    const addonsParamStr = selectedAddons.map(a => `${a.productId}:${a.quantity}`).join(',');

    const preview = await fetchPricePreview(
      selectedProduct.id,
      currency,
      totalDiscountPercent.toFixed(4),
      quantity,
      (selectedProduct.payWhatYouWant && priceParam) ? priceParam : '',
      addonsParamStr,
      apiUrl
    );

    if (preview) {
      convertedPrice = preview.convertedPrice;
      convertedCurrency = preview.convertedCurrency;
    } else {
      convertedPrice = finalPrice;
    }

  } else if (type === 'collection') {
    const mappedProducts = ((item as any).products || []).map((p: any) => {
      return {
        ...p,
        price: Number(p.price),
      };
    });
    (item as any).products = mappedProducts;

    const products = ((item as any).products || []).filter((p: any) => p.quantity > 0);
    selectedProduct = products.find((p: any) => p.id === selectedProductIdParam) || products[0];

    if (selectedProduct) {
      const basePrice = Number(selectedProduct.price);
      unitPrice = basePrice;
      const productDiscountPercent = Number(selectedProduct.discount || 0); // ratio from DB

      subtotal = basePrice * (selectedProduct.quantity || 1) * quantity;

      // Resolve details for selected addons
      for (const selected of selectedAddons) {
        const config = addonsConfig.find((a: any) => a.productId === selected.productId);
        if (config && selected.quantity > 0) {
          const addonRes = await getCheckoutItem(selected.productId, apiUrl);
          if (addonRes && addonRes.type === 'product') {
            const addonProd = addonRes.data;
            const addonDivisor = getCurrencyDivisor(addonProd.currency || selectedProduct.currency || 'USD');

            let addonPrice = config.priceOverride !== undefined && config.priceOverride !== null
              ? Number(config.priceOverride)
              : Number(addonProd.price);

            if (addonProd.currency && selectedProduct.currency && addonProd.currency.toLowerCase() !== selectedProduct.currency.toLowerCase()) {
              addonPrice = await convertCurrency(addonPrice, addonProd.currency, selectedProduct.currency);
            }

            let displayAddonPrice = addonPrice;
            if (selectedProduct.currency && selectedProduct.currency.toLowerCase() !== currency.toLowerCase()) {
              displayAddonPrice = await convertCurrency(addonPrice, selectedProduct.currency, currency);
            }

            subtotal += addonPrice * selected.quantity;
            addonItemsDetails.push({
              product: {
                ...addonProd,
                price: displayAddonPrice,
                currency: currency.toUpperCase(),
              },
              quantity: selected.quantity,
              unitPrice: displayAddonPrice,
            });
          }
        }
      }

      const productDiscountAmount = subtotal * (productDiscountPercent);
      discountAmount = productDiscountAmount;

      if (discountCode && item?.businessId) {
        const validation = await validateDiscount(item.businessId, discountCode, !isTestRoute, apiUrl);
        if (validation?.valid) {
          discountData = validation.discount;
          const priceAfterProductDiscount = subtotal - productDiscountAmount;

          if (discountData?.type === 'percentage') {
            discountAmount += priceAfterProductDiscount * (discountData.amount / 100);
          } else if (discountData) {
            const discountFloatInOrigCurrency = Number(discountData.amount);
            const discountFloat = await convertCurrency(
              discountFloatInOrigCurrency,
              discountData.currency || 'USD',
              selectedProduct.currency || 'USD'
            );
            discountAmount += discountFloat;
          }
        }
      }
    }
    finalPrice = Math.max(0, subtotal - discountAmount);

    const basePrice = Number(selectedProduct?.price || 0);
    const totalOriginalValue = basePrice * (selectedProduct?.quantity || 1) * quantity + addonItemsDetails.reduce((sum, a) => sum + a.unitPrice * a.quantity, 0);
    const totalDiscountAmount = totalOriginalValue - finalPrice;
    const totalDiscountPercent = totalOriginalValue > 0 ? (totalDiscountAmount / totalOriginalValue) * 100 : 0;

    const addonsParamStr = selectedAddons.map(a => `${a.productId}:${a.quantity}`).join(',');

    const preview = await fetchPricePreview(
      selectedProduct?.id || '',
      currency,
      totalDiscountPercent.toFixed(4),
      (selectedProduct?.quantity || 1) * quantity,
      '',
      addonsParamStr,
      apiUrl
    );

    if (preview) {
      convertedPrice = preview.convertedPrice;
      convertedCurrency = preview.convertedCurrency;
    } else {
      convertedPrice = finalPrice;
    }
  }

  const availableAddons: any[] = [];
  for (const config of addonsConfig) {
    const addonRes = await getCheckoutItem(config.productId, apiUrl);
    if (addonRes && addonRes.type === 'product') {
      const addonProd = addonRes.data;
      const parentCurrency = selectedProduct?.currency || 'USD';

      let addonPrice = config.priceOverride !== undefined && config.priceOverride !== null
        ? Number(config.priceOverride)
        : Number(addonProd.price);

      if (addonProd.currency && parentCurrency && addonProd.currency.toLowerCase() !== parentCurrency.toLowerCase()) {
        addonPrice = await convertCurrency(addonPrice, addonProd.currency, parentCurrency);
      }

      let displayAddonPrice = addonPrice;
      if (parentCurrency.toLowerCase() !== currency.toLowerCase()) {
        displayAddonPrice = await convertCurrency(addonPrice, parentCurrency, currency);
      }

      availableAddons.push({
        product: {
          ...addonProd,
          price: displayAddonPrice,
          currency: currency.toUpperCase(),
        },
        minQuantity: config.minQuantity || 0,
        maxQuantity: config.maxQuantity || null,
        priceOverride: config.priceOverride !== undefined && config.priceOverride !== null ? displayAddonPrice : null,
        isSeatAddon: !!config.isSeatAddon
      });
    }
  }

  let linkData = null;
  if (checkoutLinkId) {
    linkData = await fetchCheckoutLink(checkoutLinkId, apiUrl);
  }

  const isOutOfStock = (selectedProduct?.stock !== null && selectedProduct?.stock !== undefined && selectedProduct?.stock <= 0) ||
    (type === 'product' && (item as any)?.stock !== null && (item as any)?.stock !== undefined && (item as any)?.stock <= 0);

  return (
    <div className="min-h-screen bg-white dark:bg-[#1A1A1A] lg:dark:bg-zinc-950 text-zinc-900 dark:text-zinc-200 font-sans selection:bg-zinc-900 selection:text-zinc-200 flex justify-center transition-colors duration-300">
      <div className="w-full flex flex-col lg:flex-row min-h-screen">

        <div className="w-full lg:w-[50%] py-6 lg:py-8 xl:py-12 lg:px-6 xl:px-16 flex flex-col lg:min-h-screen relative z-40 lg:border-r border-zinc-100 dark:border-zinc-900/50 order-1 lg:order-none">
          <div className="max-w-xl mx-auto lg:mr-0 lg:ml-auto w-full px-9.5 lg:px-0">
            <div className="flex items-center justify-between mb-8 lg:mb-12 animate-in fade-in duration-700">
              <div className="flex items-center gap-4">
                {(checkoutId && step !== 'info') ? (
                  <PaymentBackButton />
                ) : (
                  cancelUrl && (
                    <Link
                      href={cancelUrl.startsWith('http') ? cancelUrl : `https://${cancelUrl}`}
                      className="p-2 rounded-full transition-colors text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 -ml-2"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </Link>
                  )
                )}
                {(() => {
                  const brand = selectedProduct?.brandRel || (item as any)?.brandRel;
                  const brandName = brand?.name || storeName;
                  const brandLogoUrl = brand?.logoUrl;
                  const brandColors = getAvatarColors(brandName);
                  return (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                        {brandLogoUrl ? (
                          <img src={brandLogoUrl} alt={brandName} className="w-full h-full object-cover" />
                        ) : (
                          <div className={`w-full h-full flex items-center justify-center font-medium text-sm uppercase ${brandColors.bg} ${brandColors.text}`}>
                            {brandName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <span className=" text-zinc-900 dark:text-zinc-200 tracking-tight leading-tight">{brandName}</span>
                    </div>
                  );
                })()}
              </div>
              <div className="">
                {!checkoutId && <CurrencySelector productCurrency={(item as any)?.currency} />}
              </div>
            </div>



            {/* Render converted values below */}
            {await (async () => {
              let displayUnitPrice = unitPrice;
              let displaySubtotal = subtotal;
              let displayDiscountAmount = discountAmount;

              if (selectedProduct && selectedProduct.currency && selectedProduct.currency.toLowerCase() !== currency.toLowerCase()) {
                displayUnitPrice = await convertCurrency(unitPrice, selectedProduct.currency, currency);
                displaySubtotal = await convertCurrency(subtotal, selectedProduct.currency, currency);
                displayDiscountAmount = await convertCurrency(discountAmount, selectedProduct.currency, currency);
              }

              return (
                <>
                  {(type === 'product' || (checkoutId && step !== 'info')) ? (
                    <OrderSummary
                      product={selectedProduct}
                      quantity={quantity}
                      storeName={storeName}
                      unitPrice={displayUnitPrice}
                      subtotal={displaySubtotal}
                      discountData={discountData}
                      discountAmount={displayDiscountAmount}
                      finalPrice={convertedPrice}
                      displayCurrency={convertedCurrency}
                      sd={sd}
                      addonItemsDetails={addonItemsDetails}
                      availableAddons={availableAddons}
                    />
                  ) : (
                    <CollectionOrderSummary
                      collection={item as any}
                      quantity={quantity}
                      storeName={storeName}
                      subtotal={displaySubtotal}
                      discountData={discountData}
                      discountAmount={displayDiscountAmount}
                      finalPrice={convertedPrice}
                      displayCurrency={convertedCurrency}
                      selectedProductId={selectedProduct?.id}
                      sd={sd}
                      addonItemsDetails={addonItemsDetails}
                      availableAddons={availableAddons}
                    />
                  )}
                </>
              );
            })()}
          </div>

          <div className="fixed bottom-6 left-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-700 hidden lg:block">
            <CheckoutFooter showTestCard={isTestRoute} />
          </div>
        </div>

        <div className="w-full lg:w-[50%] pb-10 lg:pb-6 p-6 lg:px-12 xl:px-16 bg-white dark:bg-[#1A1A1A] lg:bg-white lg:dark:bg-[#1A1A1A] flex justify-center items-start lg:min-h-screen z-30 shadow-none lg:shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.05)] dark:lg:shadow-[-10px_0_20px_-10px_rgba(0,0,0,0.8)] order-2 lg:order-none">
          <div className="w-full max-w-xl lg:mr-auto relative lg:px-6">
            <div className="px-6">
              {isTestRoute ? (
                <div className="inline-flex items-center gap-1.5 lg:mt-10 2xl:mt-15 mb-14 px-3 py-1 bg-amber-50 dark:lg:bg-amber-900/20 border border-amber-300 dark:lg:border-amber-700/50 text-amber-700 dark:lg:text-amber-500 text-xs rounded-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  {t('testMode')}
                </div>
              ) : (
                <div className="block ml-4 -mt-10 lg:mt-10 2xl:mt-15 mb-14 px-3 py-1" />
              )}

              {!whopBizId ? (
                <div className="bg-red-50 dark:lg:bg-red-950/20 border border-red-100 dark:lg:border-red-900/30 rounded-2xl space-y-4 animate-in zoom-in-95 duration-500 p-8 mt-4">
                  <span className=" text-red-600 dark:lg:text-red-400">{t('onboardingRequired')}</span>
                  <p className="text-red-600 dark:lg:text-red-400/80  leading-relaxed">
                    {t('onboardingDesc')}
                  </p>
                </div>
              ) : isCompleted ? (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl space-y-4 animate-in zoom-in-95 duration-500 p-8 mt-4 text-center">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center mx-auto mb-2">
                    <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-lg  text-emerald-900 dark:text-emerald-100">{t('paymentCompleted')}</h3>
                  <p className="text-emerald-700 dark:text-emerald-400/80  leading-relaxed">
                    {t('paymentCompletedDesc')}
                  </p>
                </div>
              ) : isExpired ? (
                <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4 animate-in zoom-in-95 duration-500 p-8 mt-4 text-center">
                  <h3 className="text-lg  text-zinc-900 dark:text-zinc-200">{t('sessionExpired')}</h3>
                  <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  leading-relaxed">
                    {t('sessionExpiredDesc')}
                  </p>
                </div>
              ) : isOutOfStock ? (
                <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4 animate-in zoom-in-95 duration-500 p-8 mt-4 text-center">
                  <h3 className="text-lg  text-zinc-900 dark:text-zinc-200">{t('outOfStock')}</h3>
                  <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  leading-relaxed">
                    {t('outOfStockDesc')}
                  </p>
                </div>
              ) : (
                <CheckoutButton
                  merchantBizId={whopBizId}
                  price={convertedPrice}
                  currency={convertedCurrency}
                  productName={selectedProduct?.name || (item as any)?.name}
                  productId={selectedProduct?.id}
                  collectionId={type === 'collection' ? item?.id : undefined}
                  isLive={!isTestRoute}
                  quantity={quantity}
                  discountCode={discountCode}
                  storeName={storeName}
                  merchantAvatar={merchant?.businessAvatarUrl}
                  customFields={selectedProduct?.customFields || (item as any)?.customFields}
                  pricingType={selectedProduct?.pricingType}
                  prefill={{
                    email: linkData?.customerEmail || em,
                    address: {
                      name: linkData?.customerName || fn,
                      country: linkData?.country || co || detectedCountry || undefined,
                      line1: linkData?.addressLine1 || al,
                      city: linkData?.city || ci,
                      state: linkData?.state || st,
                      postalCode: linkData?.postalCode || zi,
                    }
                  }}
                />
              )}
            </div>
            <div className="w-full mt-6 animate-in fade-in duration-700 lg:hidden px-6">
              <CheckoutFooter showTestCard={isTestRoute} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
