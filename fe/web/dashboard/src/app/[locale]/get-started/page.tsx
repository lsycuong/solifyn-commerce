import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
    Package, RefreshCw, BarChart3, Link2, Code2, Webhook,
    ArrowUpRight, Square,
    Zap, Key,
    FileText
} from 'lucide-react';
import Image from 'next/image';

export default async function GetStartedPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'GetStartedPage' });

    return (
        <div className="max-w-8xl mx-auto pb-24 pt-10 space-y-14">
            <section>
                <p className="text-md font-medium text-gray-800 dark:text-zinc-200 mb-4">{t('createProductTitle')}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        {
                            icon: <Package className="h-5 w-5" />,
                            iconBg: 'bg-indigo-500/10 text-indigo-400',
                            title: t('oneTimeProduct'),
                            desc: t('oneTimeProductDesc'),
                            href: '/products/create',
                            docs: 'https://docs.solifyn.com/features/products'
                        },
                        {
                            icon: <RefreshCw className="h-5 w-5" />,
                            iconBg: 'bg-violet-500/10 text-violet-400',
                            title: t('subscriptionProduct'),
                            desc: t('subscriptionProductDesc'),
                            href: '/products/create',
                            docs: 'https://docs.solifyn.com/features/products'
                        },
                        {
                            icon: <BarChart3 className="h-5 w-5" />,
                            iconBg: 'bg-pink-500/10 text-pink-400',
                            title: t('usageBasedProduct'),
                            desc: t('usageBasedProductDesc'),
                            href: '/products/create',
                            docs: 'https://docs.solifyn.com/features/usage-based-billing/introduction'
                        },
                    ].map((card) => (
                        <div
                            key={card.title}
                            className="group bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col gap-4"
                        >
                            <div className={`w-9.5 h-9.5 rounded-md border border-zinc-200 dark:border-zinc-800 flex items-center justify-center ${card.iconBg}`}>
                                {card.icon}
                            </div>
                            <div>
                                <p className="text-md text-gray-900 dark:text-zinc-200">{card.title}</p>
                                <p className="text-zinc-650 dark:text-zinc-400 mt-1 leading-relaxed">{card.desc}</p>
                            </div>
                            <div className="flex gap-2 mt-auto">
                                <Link href={card.docs} target='_blank' rel='noopener noreferrer' className="text-gray-700 dark:text-zinc-300 px-3 py-1.5 rounded-md bg-gray-100 dark:bg-zinc-800/70 hover:bg-gray-200 dark:hover:bg-zinc-800/50 transition-colors">
                                    {t('learnMore')}
                                </Link>
                                <Link href={card.href} className="text-gray-705 dark:text-zinc-300 px-3 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800/70 transition-colors">
                                    {t('createSampleProduct')}
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <p className="text-md font-medium text-gray-800 dark:text-zinc-200 mb-1">{t('integrateTitle')}</p>
                <p className="text-zinc-600 dark:text-zinc-400 mb-4">{t('integrateDesc')}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        {
                            icon: <Link2 className="h-5 w-5" />,
                            iconBg: 'bg-orange-500/10 text-orange-400',
                            title: t('paymentLinks'),
                            href: 'https://docs.solifyn.com/features/checkout/links',
                            desc: t('paymentLinksDesc'),
                        },
                        {
                            icon: <Square className="h-5 w-5" />,
                            iconBg: 'bg-purple-500/10 text-purple-400',
                            title: t('inlineCheckout'),
                            href: 'https://docs.solifyn.com/features/checkout/embed',
                            desc: t('inlineCheckoutDesc'),
                        },
                        {
                            icon: <Code2 className="h-5 w-5" />,
                            iconBg: 'bg-blue-500/10 text-blue-400',
                            title: t('fullSdk'),
                            href: 'https://docs.solifyn.com/integrate/sdk/typescript',
                            desc: t('fullSdkDesc'),
                        },
                    ].map((card) => (
                        <div
                            key={card.title}
                            className="group bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col gap-4"
                        >
                            <div className={`w-9.5 h-9.5 rounded-md border border-zinc-200 dark:border-zinc-800 flex items-center justify-center ${card.iconBg}`}>
                                {card.icon}
                            </div>
                            <div className="flex-1">
                                <p className="text-md text-gray-900 dark:text-zinc-200">{card.title}</p>
                                <p className="text-zinc-650 dark:text-zinc-400 mt-1 leading-relaxed">{card.desc}</p>
                            </div>
                            <Link href={card.href} target='_blank' rel='noopener noreferrer' className="self-start text-gray-700 dark:text-zinc-300 px-3 py-1.5 rounded-md bg-gray-100 dark:bg-zinc-800/70 dark:hover:bg-zinc-800/50 hover:bg-gray-200 transition-colors">
                                {t('learnMore')}
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-white/[0.07] rounded-xl px-5 py-4 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-yellow-500/10 text-yellow-400 flex items-center justify-center shrink-0">
                            <Zap className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-md text-gray-900 dark:text-zinc-200">{t('tryTestMode')}</p>
                            <p className="text-zinc-600 dark:text-zinc-400">{t('tryTestModeDesc')}</p>
                        </div>
                    </div>
                    <Link
                        href="/?mode=test"
                        className="w-full sm:w-auto text-center bg-gray-100 dark:bg-zinc-800/70 hover:bg-gray-200 dark:hover:bg-zinc-800/50 text-gray-900 dark:text-zinc-200 px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
                    >
                        {t('switchToTestMode')}
                    </Link>
                </div>
            </section>

            <section>
                <div className="relative bg-[url('https://app.dodopayments.com/get-started/planet-background.webp')] bg-cover bg-center w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 min-h-[298px]">
                    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-xl" />

                    <div className="relative z-10 flex flex-col justify-between gap-6 p-6 h-full">
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-3.5">
                                <h2 className="text-neutral-50 font-coconat text-lg">
                                    {t('apiWithSolifyn')} <span> Solifyn</span>
                                </h2>
                                <p className="text-neutral-300 max-w-[500px] leading-5">
                                    {t('apiWithSolifynDesc')}
                                </p>
                            </div>

                            <div className="flex flex-wrap w-full gap-3">
                                <Link
                                    href="https://docs.solifyn.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center font-display justify-center gap-2
                                        whitespace-nowrap rounded-lg ring-offset-background
                                        transition-all focus-visible:outline-none focus-visible:ring-2
                                        focus-visible:ring-ring disabled:cursor-not-allowed
                                        focus-visible:ring-offset-2 ease-in-out duration-300 relative
                                        [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0
                                        active:scale-[0.98] active:translate-y-[0.5px] touch-manipulation
                                        select-none text-button-primary-text hover:text-button-primary-fg-hover
                                        border border-transparent disabled:bg-bg-secondary
                                        disabled:text-text-tertiary disabled:border-border-tertiary
                                        disabled:pointer-events-none h-9 px-4 py-2 bg-[#0d0d0d]
                                        hover:bg-[#0d0d0d]/80 hover:border-neutral-800"
                                >
                                    <span className="inline-flex items-center gap-1 w-full justify-center transition-all duration-200 opacity-100 transform translate-y-0">
                                        <FileText className="h-4 w-4" />
                                        <span className="text-zinc-200">{t('viewDocs')}</span>
                                    </span>
                                </Link>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3.5">
                            <p className="text-neutral-300">{t('readyToConfigure')}</p>
                            <Link
                                href="/developer/api-keys"
                                className="inline-flex items-center font-display justify-center gap-2
                                    whitespace-nowrap rounded-lg ring-offset-background
                                    transition-all focus-visible:outline-none focus-visible:ring-2
                                    focus-visible:ring-ring disabled:cursor-not-allowed
                                    focus-visible:ring-offset-2 ease-in-out duration-300 relative
                                    [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0
                                    active:scale-[0.98] active:translate-y-[0.5px] touch-manipulation
                                    select-none border border-transparent h-9 px-4 py-2 w-fit
                                    bg-[#0d0d0d] hover:bg-[#0d0d0d]/80 hover:border-neutral-800
                                    text-zinc-200 hover:text-zinc-200"
                            >
                                <Key className="h-4 w-4" />
                                {t('configureApiKey')}
                            </Link>
                        </div>
                    </div>

                    <div className={`absolute hidden xl:block top-[calc(50%+72px)] -translate-y-1/2 w-[466px] h-[286px] rounded-lg border border-white/20 shadow-[0px_0px_52px_0px_rgba(0,0,0,0.55)] overflow-hidden z-20 ${locale === 'ar' ? 'left-[-48px]' : 'right-[-48px]'}`}>
                        <Image
                            alt="IDE"
                            decoding="async"
                            className="object-cover"
                            src="/images/ide.png"
                            fill
                        />
                    </div>
                </div>
            </section>

            <section>
                <p className="text-md text-gray-800 dark:text-zinc-200 mb-1">{t('powerfulSdks')}</p>
                <p className="text-zinc-650 dark:text-zinc-400 mb-4">{t('powerfulSdksDesc')}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {([
                        { name: 'TypeScript', img: 'https://app.dodopayments.com/get-started/typescript.webp', href: 'https://docs.solifyn.com/integrate/sdk/typescript' },
                        { name: 'Python', img: 'https://app.dodopayments.com/get-started/python.webp', href: 'https://docs.solifyn.com/integrate/sdk/python' },
                        { name: 'C#', img: 'https://app.dodopayments.com/get-started/csharp.webp', href: 'https://docs.solifyn.com/integrate/sdk/csharp' },
                        { name: 'Ruby', img: 'https://app.dodopayments.com/get-started/ruby.webp', href: 'https://docs.solifyn.com/integrate/sdk/ruby' },
                        { name: 'Go', img: 'https://app.dodopayments.com/get-started/golang.webp', href: 'https://docs.solifyn.com/integrate/sdk/go' },
                        { name: 'PHP', img: 'https://app.dodopayments.com/get-started/php.webp', href: 'https://docs.solifyn.com/integrate/sdk/php' },
                        { name: 'Java', img: 'https://app.dodopayments.com/get-started/java.webp', href: 'https://docs.solifyn.com/integrate/sdk/java' },
                        { name: 'Kotlin', img: 'https://app.dodopayments.com/get-started/kotlin.webp', href: 'https://docs.solifyn.com/integrate/sdk/kotlin' },
                    ]).map((lang) => (
                        <div
                            key={lang.name}
                            className="group flex items-center justify-between border border-gray-200 transition-all duration-200 dark:border-zinc-800 rounded-xl p-2.5"
                        >
                            <div className="flex items-center gap-3">
                                {lang.img ? (
                                    <img src={lang.img} alt={lang.name} width={24} height={24} className="w-7 h-7 object-contain" />
                                ) : (
                                    <span className="w-6 h-6 rounded bg-[#7F52FF] flex items-center justify-center text-zinc-200 text-xs">K</span>
                                )}
                                <span className="text-gray-800 dark:text-zinc-200">{lang.name}</span>
                            </div>
                            <Link href={lang.href} target="_blank" className="bg-gray-100 dark:bg-zinc-900 w-10 h-10 hover:bg-gray-300 hover:dark:bg-zinc-800 rounded-lg flex items-center justify-center">
                                <ArrowUpRight className="h-4.5 w-4.5 text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors" />
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <p className="text-md text-gray-800 dark:text-zinc-200 mb-1">{t('resources')}</p>
                <p className="text-zinc-650 dark:text-zinc-400 mb-4">{t('resourcesDesc')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                        { icon: <FileText className="h-5 w-5" />, label: t('exploreApiDoc'), href: 'https://docs.solifyn.com/api-reference/introduction', desc: t('exploreApiDocDesc') },
                        { icon: <Webhook className="h-5 w-5" />, label: t('webhooksRef'), href: 'https://docs.solifyn.com/api-reference/webhooks', desc: t('webhooksRefDesc') },
                    ].map((res) => (
                        <div
                            key={res.label}
                            className="group flex items-center justify-between border border-gray-200 transition-all duration-300 dark:border-zinc-800 rounded-xl p-2.5"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300">
                                    {res.icon}
                                </div>
                                <div>
                                    <p className="text-gray-900 dark:text-zinc-200">{res.label}</p>
                                    <p className="text-zinc-650 dark:text-zinc-400 mt-0.5">{res.desc}</p>
                                </div>
                            </div>

                            <Link href={res.href} target="_blank" className="bg-gray-100 dark:bg-zinc-900 w-10 h-10 hover:bg-gray-200 hover:dark:bg-zinc-800 rounded-lg flex items-center justify-center">
                                <ArrowUpRight className="h-4.5 w-4.5 text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors" />
                            </Link>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
