'use client'

import { useMemo, useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValue, useAnimationFrame, useTransform } from 'framer-motion'
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import Select from 'react-select'
import { Country, State } from 'country-state-city'
import { AlertCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'

interface AddressFormProps {
  formData: any
  setFormData: (data: any) => void
  autofillError: boolean
  setAutofillError: (v: boolean) => void
  error: string
  sessionLoading: boolean
  price: number
  handleContinueToPayment: (e: React.FormEvent) => void
  resolvedTheme: string | undefined
  mounted: boolean
  selectStyles: any
  inputClasses: string
  labelClasses: string
  isEmailLocked?: boolean
}

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
  color?: string;
  shineColor?: string;
  spread?: number;
  yoyo?: boolean;
  pauseOnHover?: boolean;
  direction?: 'left' | 'right';
  delay?: number;
}

const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  disabled = false,
  speed = 1.2,
  className = '',
  color = '#b5b5b5',
  shineColor = '#ffffff',
  spread = 120,
  yoyo = false,
  pauseOnHover = false,
  direction = 'left',
  delay = 0
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const progress = useMotionValue(0);
  const elapsedRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const directionRef = useRef(direction === 'left' ? 1 : -1);

  const animationDuration = speed * 1000;
  const delayDuration = delay * 1000;

  useAnimationFrame(time => {
    if (disabled || isPaused) {
      lastTimeRef.current = null;
      return;
    }

    if (lastTimeRef.current === null) {
      lastTimeRef.current = time;
      return;
    }

    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    elapsedRef.current += deltaTime;

    if (yoyo) {
      const cycleDuration = animationDuration + delayDuration;
      const fullCycle = cycleDuration * 2;
      const cycleTime = elapsedRef.current % fullCycle;

      if (cycleTime < animationDuration) {
        const p = (cycleTime / animationDuration) * 100;
        progress.set(directionRef.current === 1 ? p : 100 - p);
      } else if (cycleTime < cycleDuration) {
        progress.set(directionRef.current === 1 ? 100 : 0);
      } else if (cycleTime < cycleDuration + animationDuration) {
        const reverseTime = cycleTime - cycleDuration;
        const p = 100 - (reverseTime / animationDuration) * 100;
        progress.set(directionRef.current === 1 ? p : 100 - p);
      } else {
        progress.set(directionRef.current === 1 ? 0 : 100);
      }
    } else {
      const cycleDuration = animationDuration + delayDuration;
      const cycleTime = elapsedRef.current % cycleDuration;

      if (cycleTime < animationDuration) {
        const p = (cycleTime / animationDuration) * 100;
        progress.set(directionRef.current === 1 ? p : 100 - p);
      } else {
        progress.set(directionRef.current === 1 ? 100 : 0);
      }
    }
  });

  useEffect(() => {
    directionRef.current = direction === 'left' ? 1 : -1;
    elapsedRef.current = 0;
    progress.set(0);
  }, [direction]);

  const backgroundPosition = useTransform(progress, p => `${150 - p * 2}% center`);

  const handleMouseEnter = useCallback(() => {
    if (pauseOnHover) setIsPaused(true);
  }, [pauseOnHover]);

  const handleMouseLeave = useCallback(() => {
    if (pauseOnHover) setIsPaused(false);
  }, [pauseOnHover]);

  const gradientStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(${spread}deg, ${color} 0%, ${color} 35%, ${shineColor} 50%, ${color} 65%, ${color} 100%)`,
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  };

  return (
    <motion.span
      className={`inline-block ${className}`}
      style={{ ...gradientStyle, backgroundPosition }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {text}
    </motion.span>
  );
};

export default function AddressForm({
  formData,
  setFormData,
  autofillError,
  setAutofillError,
  error,
  sessionLoading,
  price,
  handleContinueToPayment,
  resolvedTheme,
  mounted,
  selectStyles,
  inputClasses,
  labelClasses,
  isEmailLocked = false
}: AddressFormProps) {
  const t = useTranslations('checkout')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const countryAutofillRef = useRef<HTMLSelectElement>(null);

  // Detect browser autofill for the hidden country input.
  // Browsers often skip React synthetic events when autofilling,
  // so we poll the DOM value after a short delay on animation / change events.
  const handleCountryAutofill = (rawValue: string) => {
    const val = findClosestCountry(rawValue);
    if (val) {
      setFormData((prev: any) => ({ ...prev, country: val, state: '', city: '' }));
      setAutofillError(false);
    } else if (rawValue) {
      setFormData((prev: any) => ({ ...prev, country: 'US', state: '', city: '' }));
      setAutofillError(true);
    }
  };

  useEffect(() => {
    const el = countryAutofillRef.current;
    if (!el) return;
    // Poll the input value shortly after mount/autofill animation fires
    const poll = () => {
      if (el.value) handleCountryAutofill(el.value);
    };
    // Some browsers fire animationstart on autofilled inputs
    el.addEventListener('animationstart', poll);
    return () => el.removeEventListener('animationstart', poll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const validateAndContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    const trimmedName = (formData.name || '').trim();
    const trimmedEmail = (formData.email || '').trim();
    const trimmedPhone = (formData.phone || '').trim();
    const trimmedLine1 = (formData.line1 || '').trim();
    const trimmedPostalCode = (formData.postalCode || '').trim();
    const trimmedState = (formData.state || '').trim();

    if (!trimmedName) {
      errors.name = t('address.requiredName');
    } else if (trimmedName.length < 2) {
      errors.name = t('address.invalidName');
    }

    const typos = [
      'gmai.com', 'gamil.com', 'gmaill.com', 'gml.com', 'gmal.com', 'gmai.co', 'gamil.co',
      'hotmai.com', 'hotamil.com', 'hotmial.com',
      'yaho.com', 'yahoo.co',
      'outlok.com'
    ];
    const emailParts = trimmedEmail.split('@');
    const emailDomain = emailParts.length === 2 ? emailParts[1].toLowerCase() : '';

    if (!trimmedEmail) {
      errors.email = t('address.requiredEmail');
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail) || typos.includes(emailDomain)) {
      errors.email = t('address.invalidEmail');
    }

    if (trimmedPhone && !isValidPhoneNumber(trimmedPhone)) {
      errors.phone = t('address.invalidPhone');
    }

    if (!formData.country) {
      errors.country = t('address.requiredCountry');
    }

    if (!trimmedLine1) {
      errors.line1 = t('address.requiredLine1');
    }

    if (!trimmedPostalCode) {
      errors.postalCode = t('address.requiredPostalCode');
    } else if (trimmedPostalCode.length < 3) {
      errors.postalCode = t('address.invalidPostalCode');
    }

    // Only require state if the country has states defined
    if (states.length > 0 && !trimmedState) {
      errors.state = t('address.requiredState');
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length === 0) {
      handleContinueToPayment(e);
    }
  };

  const countries = useMemo(() => Country.getAllCountries().map(c => ({
    value: c.isoCode,
    label: c.name
  })), []);

  const states = useMemo(() =>
    formData.country ? State.getStatesOfCountry(formData.country).map(s => ({
      value: s.isoCode,
      label: s.name
    })) : [], [formData.country]);

  // Normalize Unicode (strip diacritics) for fuzzy country name matching
  const normalizeStr = (s: string) =>
    s.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const findClosestCountry = (input: string) => {
    if (!input) return null;
    const raw = input.trim();
    // 1. Exact ISO code match (e.g. "VN", "US")
    const byCode = countries.find(c => c.value.toUpperCase() === raw.toUpperCase());
    if (byCode) return byCode.value;
    // 2. Exact English name match
    const byLabel = countries.find(c => c.label.toLowerCase() === raw.toLowerCase());
    if (byLabel) return byLabel.value;
    // 3. Normalized (no-diacritics) match — handles "Viet Nam", "Việt Nam", etc.
    const norm = normalizeStr(raw);
    const byNorm = countries.find(c => normalizeStr(c.label) === norm);
    if (byNorm) return byNorm.value;
    // 4. Partial include fallback
    const byPartial = countries.find(c => normalizeStr(c.label).includes(norm) || norm.includes(normalizeStr(c.label)));
    return byPartial ? byPartial.value : null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 -mt-5"
    >

      <form onSubmit={validateAndContinue} className="space-y-8">
        {/* Contact Section */}
        <div className="space-y-4">
          <h3 className=" flex items-center gap-2 text-zinc-900 dark:text-zinc-200">
            {t('address.contactInfo')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div className="relative group">
              <label className={labelClasses}>{t('address.fullName')}</label>
              <div className="relative">
                <input
                  required
                  id="checkout-name"
                  name="name"
                  autoComplete="section-checkout billing name"
                  type="text"
                  placeholder={t('address.fullNamePlaceholder')}
                  className={`${inputClasses} ${fieldErrors.name ? 'border-red-500 ring-1 ring-red-500/20' : ''}`}
                  value={formData.name}
                  onChange={e => {
                    setFormData({ ...formData, name: e.target.value });
                    if (fieldErrors.name) setFieldErrors(prev => {
                      const next = { ...prev };
                      delete next.name;
                      return next;
                    });
                  }}
                />
                <AnimatePresence>
                  {fieldErrors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-500 mt-1  flex items-center gap-1 ml-1"
                    >
                      <AlertCircle className="w-3 h-3" /> {fieldErrors.name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="relative group">
              <label className={labelClasses}>{t('address.email')}</label>
              <div className="relative">
                <input
                  required
                  readOnly={isEmailLocked}
                  id="checkout-email"
                  name="email"
                  autoComplete="section-checkout billing email"
                  type="email"
                  placeholder={t('address.emailPlaceholder')}
                  className={`${inputClasses} ${fieldErrors.email ? 'border-red-500 ring-1 ring-red-500/20' : ''} ${isEmailLocked ? 'bg-zinc-50 dark:bg-zinc-900/50 elect-none opacity-80 border-dashed' : ''}`}
                  value={formData.email}
                  onChange={e => {
                    if (isEmailLocked) return;
                    setFormData({ ...formData, email: e.target.value });
                    if (fieldErrors.email) setFieldErrors(prev => {
                      const next = { ...prev };
                      delete next.email;
                      return next;
                    });
                  }}
                />
                {isEmailLocked && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 pointer-events-none text-xs font-semibold flex items-center gap-1">
                    Locked
                  </span>
                )}
                <AnimatePresence>
                  {fieldErrors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-500 mt-1  flex items-center gap-1 ml-1"
                    >
                      <AlertCircle className="w-3 h-3" /> {fieldErrors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
            {/* 
            <div className="relative group">
              <label className={labelClasses}>{t('address.phone')}</label>
              <div className="relative phone-input-container">
                {mounted && (
                  <PhoneInput
                    international
                    id="checkout-phone"
                    name="phone"
                    autoComplete="section-checkout billing tel"
                    defaultCountry={formData.country as any}
                    value={formData.phone}
                    onChange={val => {
                      setFormData({ ...formData, phone: val || '' });
                      if (fieldErrors.phone) setFieldErrors(prev => {
                        const next = { ...prev };
                        delete next.phone;
                        return next;
                      });
                    }}
                    className={`custom-phone-input ${resolvedTheme === 'dark' ? 'dark' : ''} ${fieldErrors.phone ? 'error' : ''}`}
                    placeholder={t('address.phonePlaceholder')}
                  />
                )}
                {!mounted && <div className={inputClasses} />}
                <AnimatePresence>
                  {fieldErrors.phone && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-500 mt-1 flex items-center gap-1 ml-1"
                    >
                      <AlertCircle className="w-3 h-3" /> {fieldErrors.phone}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div> */}
          </div>
        </div>


        {/* Billing Section */}
        <div className="space-y-4">
          <h3 className=" flex items-center gap-2 text-zinc-900 dark:text-zinc-200">
            {t('address.billingAddress')}
          </h3>

          <div className={`border ${autofillError ? 'border-red-500 bg-red-50/5' : 'border-zinc-300 dark:border-zinc-700'} rounded-[0.5rem] overflow-hidden transition-all duration-300`}>
            {/* Country Field */}
            <div className={`relative border-b transition-colors duration-200 ${fieldErrors.country ? 'border-b-red-500 bg-red-500/5' : 'border-zinc-300 dark:border-zinc-700'}`}>
              <div className="">
                {mounted ? (
                  <div className="relative">
                    <select
                      ref={countryAutofillRef}
                      id="checkout-country-autofill"
                      name="country"
                      autoComplete="section-checkout billing country"
                      className="absolute inset-0 opacity-0 pointer-events-none z-0 w-full h-full"
                      tabIndex={-1}
                      value={formData.country}
                      onChange={(e) => handleCountryAutofill(e.target.value)}
                    >
                      <option value="" />
                      {countries.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                    <Select
                      options={countries}
                      value={countries.find(c => c.value === formData.country)}
                      onChange={(opt: any) => {
                        setFormData({ ...formData, country: opt?.value || '', state: '', city: '' });
                        setAutofillError(false);
                        if (fieldErrors.country) setFieldErrors(prev => {
                          const next = { ...prev };
                          delete next.country;
                          return next;
                        });
                      }}
                      styles={{
                        ...selectStyles,
                        control: (base: any, state: any) => ({
                          ...selectStyles.control(base, state),
                          borderBottom: fieldErrors.country ? '1px solid #ef4444' : selectStyles.control(base, state).borderBottom
                        })
                      }}
                      placeholder={t('address.selectCountry')}
                      menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                    />
                  </div>
                ) : (
                  <div className="h-[42px] animate-pulse bg-zinc-50 dark:bg-zinc-900/50" />
                )}
              </div>
              <AnimatePresence>
                {fieldErrors.country && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-red-500 pb-2 flex items-center gap-1.5 ml-4 text-[0.8rem]"
                  >
                    <AlertCircle className="w-3 h-3" /> {fieldErrors.country}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Address Line */}
            <div className={`border-b transition-colors duration-200 ${fieldErrors.line1 ? 'border-b-red-500 bg-red-500/5' : 'border-zinc-300 dark:border-zinc-700'}`}>
              <input
                required
                id="checkout-address"
                name="address-line1"
                autoComplete="section-checkout billing address-line1"
                type="text"
                placeholder={t('address.addressLine')}
                className={`w-full px-4 h-[42px] bg-transparent border-none outline-none text-[0.85rem] text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-500 dark:placeholder:text-zinc-600 dark:text-zinc-300  ${fieldErrors.line1 ? 'bg-red-50/10' : ''}`}
                value={formData.line1}
                onChange={e => {
                  setFormData({ ...formData, line1: e.target.value });
                  if (fieldErrors.line1) setFieldErrors(prev => {
                    const next = { ...prev };
                    delete next.line1;
                    return next;
                  });
                }}
              />
              <AnimatePresence>
                {fieldErrors.line1 && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-red-500 pb-2 flex items-center gap-1.5 ml-4 text-[0.8rem]"
                  >
                    <AlertCircle className="w-3 h-3" /> {fieldErrors.line1}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* City & Postal Code */}
            <div className="grid grid-cols-2 border-b border-zinc-300 dark:border-zinc-700">
              <div className="relative border-r border-zinc-300 dark:border-zinc-700">
                <input
                  id="checkout-city"
                  name="address-level2"
                  autoComplete="section-checkout billing address-level2"
                  type="text"
                  placeholder={t('address.city')}
                  className="w-full px-4 h-[42px] bg-transparent border-none outline-none text-[0.85rem] text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-500 dark:placeholder:text-zinc-600 dark:text-zinc-400 "
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className={`relative transition-colors duration-200 ${fieldErrors.postalCode ? 'bg-red-500/5' : ''}`}>
                <input
                  required
                  id="checkout-postal-code"
                  name="postal-code"
                  autoComplete="section-checkout billing postal-code"
                  type="text"
                  placeholder={t('address.postalCode')}
                  className={`w-full px-4 h-[42px] bg-transparent border-none outline-none text-[0.85rem] text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-500 dark:placeholder:text-zinc-600 dark:text-zinc-300  ${fieldErrors.postalCode ? 'bg-red-50/10' : ''}`}
                  value={formData.postalCode}
                  onChange={e => {
                    setFormData({ ...formData, postalCode: e.target.value });
                    if (fieldErrors.postalCode) setFieldErrors(prev => {
                      const next = { ...prev };
                      delete next.postalCode;
                      return next;
                    });
                  }}
                />
                <AnimatePresence>
                  {fieldErrors.postalCode && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-500 pb-2 flex items-center gap-1.5 ml-4 text-[0.8rem]"
                    >
                      <AlertCircle className="w-3 h-3" /> {fieldErrors.postalCode}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* State Field */}
            <div className={`relative transition-colors duration-200 ${fieldErrors.state ? 'bg-red-500/5' : ''}`}>
              <input
                id="checkout-state"
                name="address-level1"
                autoComplete="section-checkout billing address-level1"
                type="text"
                placeholder={t('address.state')}
                className={`w-full px-4 h-[42px] bg-transparent border-none outline-none text-[0.85rem] text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-500 dark:placeholder:text-zinc-600 dark:text-zinc-300  ${fieldErrors.state ? 'bg-red-50/10' : ''}`}
                value={formData.state}
                onChange={e => {
                  setFormData({ ...formData, state: e.target.value });
                  if (fieldErrors.state) setFieldErrors(prev => {
                    const next = { ...prev };
                    delete next.state;
                    return next;
                  });
                }}
              />
              <AnimatePresence>
                {fieldErrors.state && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-red-500 pb-2 flex items-center gap-1.5 ml-4 text-[0.8rem]"
                  >
                    <AlertCircle className="w-3 h-3" /> {fieldErrors.state}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
          {error ? (
            <p className="text-red-500 mt-2 flex items-center gap-1.5 px-1 animate-in fade-in slide-in-from-top-1 ">
              <AlertCircle className="w-3.5 h-3.5" />
              {error}
            </p>
          ) : autofillError ? (
            <p className="text-red-500 mt-2 flex items-center gap-1.5 px-1 animate-in fade-in slide-in-from-top-1 ">
              <AlertCircle className="w-3.5 h-3.5" />
              {t('address.autofillError')}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={sessionLoading}
          className="w-full group/btn relative overflow-hidden h-10 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg  transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
          <div className="relative font-semibold flex items-center justify-center gap-3 text-sm">
            {sessionLoading ? (
              <ShinyText
                text={t('button.initializing')}
                speed={1.2}
                color={resolvedTheme === 'dark' ? '#71717a' : '#b5b5b5'}
                shineColor={resolvedTheme === 'dark' ? '#09090b' : '#ffffff'}
                className="font-semibold tracking-tight text-sm"
              />
            ) : (
              <span className="tracking-tight">{price === 0 ? t('button.completeOrder') : t('button.continueToPayment')}</span>
            )}
          </div>
        </button>
      </form>

      <div className="flex flex-col items-center justify-end px-6 text-center animate-in fade-in duration-700">
        <p className="text-zinc-600 dark:text-zinc-400 leading-normal max-w-md mb-2.5">
          {t('button.orderProcessedBy', { domain: 'solifyn.com' })}
        </p>
        <div className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400 tracking-tight">
          <Link href="https://solifyn.com" target="_blank">Solifyn</Link>
          <span className="w-0.5 h-0.5 rounded-full bg-gray-400" />
          <Link href="https://solifyn.com/privacy-policy" target="_blank">{t('button.privacyPolicy')}</Link>
          <span className="w-0.5 h-0.5 rounded-full bg-gray-400" />
          <Link href="https://solifyn.com/terms-of-service" target="_blank">{t('button.termsOfService')}</Link>
        </div>
      </div>

      <style jsx global>{`
        /* Trick: Chrome fires animationstart on autofilled inputs if a keyframe is defined */
        @keyframes autofillStart { from {} to {} }
        #checkout-country-autofill:-webkit-autofill {
          animation-name: autofillStart;
          animation-duration: 0.001s;
        }

        .custom-phone-input {
          display: flex;
          align-items: center;
          width: 100%;
          height: 42px;
          border: 1px solid #d4d4d8;
          border-radius: 0.5rem;
          padding: 0 1rem;
          background: transparent;
          transition: all 0.2s;
        }
        .custom-phone-input.dark {
          border-color: #3f3f46;
        }
        .custom-phone-input:focus-within {
          border-color: #18181b;
          box-shadow: 0 0 0 1px #18181b;
        }
        .custom-phone-input.dark:focus-within {
          border-color: #f4f4f5;
          box-shadow: 0 0 0 1px #f4f4f5;
        }
        .custom-phone-input.error {
          border-color: #ef4444 !important;
        }
        .custom-phone-input.error:focus-within {
          border-color: #ef4444 !important;
          box-shadow: 0 0 0 1px #ef4444 !important;
        }
        .custom-phone-input input {
          flex: 1;
          border: none;
          outline: none;
          background: transparent;
          font-size: 0.85rem;
          color: inherit;
          cursor: text !important;
        }
        .PhoneInputCountry {
          height: 100%;
          padding-right: 0.75rem;
          margin-right: 0.75rem;
          border-right: 1px solid #d4d4d8;
          display: flex;
          align-items: center;
        }
        .custom-phone-input.dark .PhoneInputCountry {
          border-right-color: #3f3f46;
        }
        .PhoneInputCountryIcon {
          width: 20px !important;
          height: 15px !important;
          margin-right: 2px !important;
          box-shadow: none !important;
          border: none !important;
        }
        .PhoneInputCountryIcon img {
          display: block;
          width: 100%;
          height: 100%;
        }
        .PhoneInputCountrySelectArrow {
          display: block;
          content: '';
          width: 0.45em;
          height: 0.45em;
          margin-top: -3px;
          border-style: solid;
          border-width: 1px 1px 0 0;
          transform: rotate(135deg);
          opacity: 0.45;
        }
        .custom-phone-input select {
          margin-left: -30px;
          cursor: pointer;
          border: none;
          outline: none;
          background: transparent;
          color: inherit;
        }
        .custom-phone-input.dark select option {
          background-color: #18181b;
          color: #f4f4f5;
        }
      `}</style>
    </motion.div>
  )
}
