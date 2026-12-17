'use client'

import { useState, useEffect, useMemo } from 'react'
import { ChevronDown, Copy, Check, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Select } from '@/components/ui/Select'
import { SideModal } from '@/components/ui/SideModal'
import { useUser } from '@/context/UserContext'
import { Country } from 'country-state-city'


interface ShareLinkModalProps {
  isOpen: boolean
  onClose: () => void
  item?: any
  type?: 'product' | 'collection'
  locale: string
  mode?: 'share' | 'manage'
  initialData?: any
  onSave?: (data: any) => Promise<void>
  products?: any[]
  collections?: any[]
  t: any
}

const Toggle = ({ label, enabled, onChange, activeColor = 'bg-zinc-700' }: { label: string, enabled: boolean, onChange: (v: boolean) => void, activeColor?: string }) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-300 ">{label}</span>
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5.5 w-11 items-center rounded-full transition-colors focus:outline-none ${enabled ? activeColor : 'bg-zinc-300 dark:bg-zinc-800'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-zinc-950 transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
      />
    </button>
  </div>
)

const AdvancedInput = ({ label, value, onChange, placeholder }: { label: string, value: string, onChange: (v: string) => void, placeholder?: string }) => (
  <div className="space-y-1.5">
    <label className=" text-zinc-600 dark:text-zinc-300">{label}</label>
    <input
      type="text"
      placeholder={placeholder}
      className="w-full px-3 mt-2 py-2.5 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-white outline-none transition-all placeholder:text-zinc-600 dark:text-zinc-300 dark:placeholder:text-zinc-600"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
)

export function ShareLinkModal({ isOpen, onClose, item: initialItem, type: initialType = 'product', locale, mode = 'share', initialData, onSave, products = [], collections = [], t }: ShareLinkModalProps) {
  const { isLive } = useUser()
  const [selectedType, setSelectedType] = useState<'product' | 'collection'>(initialType)
  const [selectedItem, setSelectedItem] = useState<any>(() => {
    if (!initialItem) return null
    if (initialType === 'product') {
      return products.find(p => p.id === initialItem.id || p.id === initialItem.whopId) || initialItem
    }
    return collections.find(c => c.id === initialItem.id) || initialItem
  })
  const [title, setTitle] = useState(initialData?.title || '')
  const [quantity, setQuantity] = useState(initialData?.quantity || 1)
  const [redirectUrl, setRedirectUrl] = useState(initialData?.redirectUrl || '')
  const [cancelUrl, setCancelUrl] = useState(initialData?.cancelUrl || '')
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(!!initialData)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  // Advanced Settings Inputs
  const [fullName, setFullName] = useState(initialData?.customerName || '')
  const [email, setEmail] = useState(initialData?.customerEmail || '')
  const [country, setCountry] = useState(initialData?.country || '')
  const [state, setState] = useState(initialData?.state || '')
  const [city, setCity] = useState(initialData?.city || '')
  const [zipCode, setZipCode] = useState(initialData?.postalCode || '')
  const [addressLine, setAddressLine] = useState(initialData?.addressLine1 || '')

  // Advanced Settings Toggles
  const [showDiscounts, setShowDiscounts] = useState(initialData?.showDiscounts !== undefined ? initialData.showDiscounts : true)
  const countries = useMemo(() => {
    return Country.getAllCountries().map((c) => ({
      value: c.isoCode,
      searchLabel: c.name,
      label: (
        <div className="flex items-center gap-2">
          <img src={`https://flagcdn.com/${c.isoCode.toLowerCase()}.svg`} alt={c.name} className="w-4 h-3 object-cover rounded-sm" />
          <span className="truncate">{c.name}</span>
        </div>
      )
    })).sort((a, b) => a.searchLabel.localeCompare(b.searchLabel));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setTitle('')
      setQuantity(1)
      setRedirectUrl('')
      setCancelUrl('')
      setFullName('')
      setEmail('')
      setCountry('')
      setState('')
      setCity('')
      setZipCode('')
      setAddressLine('')
      setShowDiscounts(true)
      setIsAdvancedOpen(false)
      setSelectedItem(null)
    }
  }, [isOpen])

  // Initialize data when editing
  useEffect(() => {
    if (initialItem) {
      if (selectedType === 'product') {
        setSelectedItem(products.find(p => p.id === initialItem.id || p.id === initialItem.whopId) || initialItem)
      } else {
        setSelectedItem(collections.find(c => c.id === initialItem.id) || initialItem)
      }
    }
  }, [initialItem, selectedType, products, collections])

  useEffect(() => {
    if (initialData) {
      if (initialData.productId) {
        setSelectedType('product')
        setSelectedItem(products.find(p => p.id === initialData.productId || p.id === initialData.product?.whopId) || null)
      } else if (initialData.collectionId) {
        setSelectedType('collection')
        setSelectedItem(collections.find(c => c.id === initialData.collectionId) || null)
      }

      setTitle(initialData.title || '')
      setQuantity(initialData.quantity || 1)
      setRedirectUrl(initialData.redirectUrl || '')
      setCancelUrl(initialData.cancelUrl || '')
      setFullName(initialData.customerName || '')
      setEmail(initialData.customerEmail || '')
      setCountry(initialData.country || '')
      setState(initialData.state || '')
      setCity(initialData.city || '')
      setZipCode(initialData.postalCode || '')
      setAddressLine(initialData.addressLine1 || '')
      setShowDiscounts(initialData.showDiscounts !== undefined ? initialData.showDiscounts : true)
      setIsAdvancedOpen(true)
    }
  }, [initialData, products, collections])


  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
  let finalUrl: URL;

  const urlBase = baseUrl || 'http://localhost:3000';

  if (mode === 'manage' && initialData?.id) {
    // Persistent link uses the new simplified format
    finalUrl = new URL(`${baseUrl}/checkout`, urlBase);
    finalUrl.searchParams.set('id', initialData.id);
  } else {
    // Ephemeral share link uses the detailed format
    const checkoutUrl = isLive
      ? `${baseUrl}/checkout/${selectedItem?.id}`
      : `${baseUrl}/checkout/test/${selectedItem?.id}`

    finalUrl = new URL(checkoutUrl, urlBase)
    if (quantity > 1) finalUrl.searchParams.set('qty', quantity.toString())
    if (redirectUrl) finalUrl.searchParams.set('redirect_url', redirectUrl)
    if (cancelUrl) finalUrl.searchParams.set('cancel_url', cancelUrl)

    // Add advanced settings to URL
    if (fullName) finalUrl.searchParams.set('fn', fullName)
    if (email) finalUrl.searchParams.set('em', email)
    if (country) finalUrl.searchParams.set('co', country)
    if (state) finalUrl.searchParams.set('st', state)
    if (city) finalUrl.searchParams.set('ci', city)
    if (zipCode) finalUrl.searchParams.set('zi', zipCode)
    if (addressLine) finalUrl.searchParams.set('al', addressLine)
    if (!showDiscounts) finalUrl.searchParams.set('sd', '0')
  }

  const fullUrl = finalUrl.toString()

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const footerButton = mode === 'share' ? (
    <button
      onClick={handleCopy}
      className="w-full py-2.5 bg-zinc-900 dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-100 text-zinc-200 dark:text-black rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2 "
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      {copied ? t('ShareModal.actions.copied') : t('ShareModal.actions.copy')}
    </button>
  ) : (
    <button
      onClick={async () => {
        setLoading(true)
        const data = {
          title,
          productId: selectedType === 'product' ? selectedItem?.id : undefined,
          collectionId: selectedType === 'collection' ? selectedItem?.id : undefined,
          customerName: fullName,
          customerEmail: email,
          addressLine1: addressLine,
          city,
          state,
          postalCode: zipCode,
          country,
          quantity,
          redirectUrl,
          cancelUrl,
          showDiscounts
        }
        if (onSave) await onSave(data)
        setLoading(false)
        onClose()
      }}
      className="w-full py-2.5 bg-zinc-900 dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-100 text-zinc-200 dark:text-black rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2  disabled:opacity-50"
      disabled={loading || !selectedItem}
    >
      {loading ? t('ShareModal.actions.saving') : (initialData ? t('ShareModal.actions.update') : t('ShareModal.actions.create'))}
    </button>
  );

  return (
    <SideModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'manage'
        ? (initialData ? t('ShareModal.editTitle') : t('ShareModal.createTitle'))
        : t('ShareModal.paymentLinkTitle', { name: selectedItem?.name || '' })
      }
      description={t('ShareModal.description')}
      maxWidth="max-w-lg"
      footer={footerButton}
    >
      {/* Item Selection (only in manage mode) */}
      {mode === 'manage' && (
        <div className="space-y-4 p-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <button
              onClick={() => { setSelectedType('product'); setSelectedItem(products[0] || null); }}
              className={`flex-1 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all ${selectedType === 'product' ? 'bg-white dark:bg-zinc-900  text-zinc-950 dark:text-zinc-200 ring-1 ring-zinc-200 dark:ring-zinc-700' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
            >
              {t('ShareModal.tabs.product')}
            </button>
            <button
              onClick={() => { setSelectedType('collection'); setSelectedItem(collections[0] || null); }}
              className={`flex-1 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all ${selectedType === 'collection' ? 'bg-white dark:bg-zinc-900  text-zinc-950 dark:text-zinc-200 ring-1 ring-zinc-200 dark:ring-zinc-700' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
            >
              {t('ShareModal.tabs.collection')}
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-zinc-600 dark:text-zinc-300">
              {t('ShareModal.fields.selectItem', { type: selectedType === 'product' ? t('ShareModal.tabs.product').toLowerCase() : t('ShareModal.tabs.collection').toLowerCase() })}
            </label>
            <Select
              options={(selectedType === 'product' ? products : collections).map(i => ({
                value: i.id,
                label: i.name,
                searchLabel: i.name
              }))}
              className='mt-2'
              value={selectedItem?.id}
              onChange={(id) => setSelectedItem((selectedType === 'product' ? products : collections).find(i => i.id === id))}
              placeholder={t('ShareModal.fields.placeholder', { type: selectedType === 'product' ? t('ShareModal.tabs.product').toLowerCase() : t('ShareModal.tabs.collection').toLowerCase() })}
            />
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-zinc-600 dark:text-zinc-300">{t('ShareModal.fields.quantity')}</label>
          <input
            type="number"
            min="1"
            className="w-full px-4 py-2 mt-2 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-white outline-none transition-all"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-zinc-600 dark:text-zinc-300">{t('ShareModal.fields.redirectUrl')}</label>
          <div className="flex items-center mt-2 border border-zinc-300 dark:border-zinc-800 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-black dark:focus-within:ring-white transition-all">
            <span className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300 border-r border-zinc-300 dark:border-zinc-800">https://</span>
            <input
              type="text"
              placeholder="www.example.com/success"
              className="flex-1 px-4 py-2.5 bg-transparent text-zinc-900 dark:text-zinc-200 outline-none placeholder:text-zinc-600 dark:text-zinc-300 dark:placeholder:text-zinc-600"
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-zinc-600 dark:text-zinc-300">{t('ShareModal.fields.cancelUrl')}</label>
          <div className="flex items-center mt-2 border border-zinc-300 dark:border-zinc-750 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-black dark:focus-within:ring-white transition-all">
            <span className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300 border-r border-zinc-300 dark:border-zinc-750">https://</span>
            <input
              type="text"
              placeholder="www.example.com/cancel"
              className="flex-1 px-4 py-2.5 bg-transparent text-zinc-900 dark:text-zinc-200 outline-none placeholder:text-zinc-600 dark:text-zinc-300 dark:placeholder:text-zinc-600"
              value={cancelUrl}
              onChange={(e) => setCancelUrl(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
            className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${isAdvancedOpen ? 'rotate-180' : ''}`} />
            {t('ShareModal.fields.advancedSettings')}
          </button>

          <AnimatePresence>
            {isAdvancedOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-6 pt-2"
                style={{ overflow: isAdvancedOpen ? 'visible' : 'hidden' }}
              >
                {/* Input Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AdvancedInput label={t('ShareModal.fields.fullName')} value={fullName} onChange={setFullName} placeholder="John Doe" />
                  <AdvancedInput label={t('ShareModal.fields.email')} value={email} onChange={setEmail} placeholder="john@example.com" />
                  <div className="space-y-1.5">
                    <label className="text-zinc-600 dark:text-zinc-300">{t('ShareModal.fields.country')}</label>
                    <Select
                      options={countries}
                      value={country}
                      onChange={setCountry}
                      placeholder={t('ShareModal.fields.countryPlaceholder')}
                      className="mt-2"
                    />
                  </div>
                  <AdvancedInput label={t('ShareModal.fields.state')} value={state} onChange={setState} placeholder="California" />
                  <AdvancedInput label={t('ShareModal.fields.city')} value={city} onChange={setCity} placeholder="Los Angeles" />
                  <AdvancedInput label={t('ShareModal.fields.zipCode')} value={zipCode} onChange={setZipCode} placeholder="90001" />
                  <div className="col-span-1 sm:col-span-2">
                    <AdvancedInput label={t('ShareModal.fields.addressLine')} value={addressLine} onChange={setAddressLine} placeholder="123 Main St" />
                  </div>
                </div>

                <div className="h-px bg-zinc-300 dark:bg-zinc-800 w-full" />

                {/* Toggle Section */}
                <div className="space-y-4">
                  <Toggle
                    label={t('ShareModal.fields.showDiscounts')}
                    enabled={showDiscounts}
                    onChange={setShowDiscounts}
                    activeColor="bg-blue-600"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {mode === 'manage' && (
          <div className="space-y-2">
            <label className="text-zinc-600 dark:text-zinc-300">{t('ShareModal.fields.internalTitle')}</label>
            <input
              type="text"
              placeholder={t('ShareModal.fields.internalTitlePlaceholder')}
              className="w-full px-4 py-2.5 mt-2 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-white outline-none transition-all placeholder:text-zinc-600 dark:text-zinc-300 dark:placeholder:text-zinc-600"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
        )}

        {mode === 'share' && (
          <div className="space-y-2 pt-3">
            <label className="text-zinc-600 dark:text-zinc-300">{t('ShareModal.fields.paymentLink')}</label>
            <div className="flex gap-2 mt-2">
              <input
                readOnly
                className="flex-1 px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300 select-all cursor-default bg-zinc-50 dark:bg-transparent min-w-0"
                value={fullUrl}
              />
              <button
                onClick={() => window.open(fullUrl, '_blank')}
                className="px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 hover:border-zinc-400 dark:hover:border-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                title={t('ShareModal.actions.open')}
              >
                <span>{t('ShareModal.actions.open')}</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </SideModal>
  );
}
