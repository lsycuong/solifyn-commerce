"use client";

import React, { useEffect, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { useTranslations } from 'next-intl';
import { ShieldAlert, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';
import { Link } from '@/i18n/routing';

interface RestrictionViewProps {
  type: 'test_mode' | 'missing_key' | 'invalid_key';
  refreshUser: () => void;
  overrideTitle?: string;
  overrideDesc?: string;
}

export const RestrictionView: React.FC<RestrictionViewProps> = ({
  type,
  refreshUser,
  overrideTitle,
  overrideDesc
}) => {
  const t = useTranslations('LiveModeGuard');
  const { toggleLiveMode } = useUser();
  const isInvalid = type === 'invalid_key';
  const isTestMode = type === 'test_mode';

  const defaultTitle = isTestMode ? t('testModeTitle') : (isInvalid ? t('invalidKeyTitle') : t('title'));
  const defaultDesc = isTestMode ? t('testModeDesc') : (isInvalid ? t('invalidKeyDesc') : t('description'));

  const handleSwitchToLive = () => {
    toggleLiveMode(true);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-xl ">
      <div className={`w-16 h-16 ${isInvalid ? 'bg-red-100 dark:bg-red-500/10' : 'bg-amber-100 dark:bg-amber-500/10'} rounded-full flex items-center justify-center mb-6`}>
        {isInvalid ? (
          <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-500" />
        ) : (
          <ShieldAlert className="w-8 h-8 text-amber-600 dark:text-amber-500" />
        )}
      </div>

      <h2 className="text-xl  text-zinc-900 dark:text-zinc-200 mb-2 tracking-tight">
        {overrideTitle || defaultTitle}
      </h2>

      <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 max-w-md mb-8 leading-relaxed">
        {overrideDesc || defaultDesc}
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {!isTestMode ? (
          <>
            <Link
              href="/settings/business"
              className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-xl  hover:opacity-90 transition-all"
            >
              {t('connectBtn')}
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              onClick={() => refreshUser()}
              className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-zinc-200/5 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-white/10 rounded-xl  hover:bg-zinc-50 dark:hover:bg-white/10 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </>
        ) : (
          <button
            onClick={handleSwitchToLive}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg  hover:opacity-90 transition-all shadow-lg shadow-zinc-900/10 dark:shadow-none"
          >
            <RefreshCw className="w-4 h-4" />
            {t('switchToLiveBtn')}
          </button>
        )}
      </div>
    </div>
  );
};

interface LiveModeGuardProps {
  children: React.ReactNode;
  requireLive?: boolean;
  overrideTitle?: string;
  overrideDesc?: string;
}

const LiveModeGuard: React.FC<LiveModeGuardProps> = ({
  children,
  requireLive = false,
  overrideTitle,
  overrideDesc
}) => {
  const { user, isLive, refreshUser, loading } = useUser();
  const [hasKeyError, setHasKeyError] = useState(false);

  useEffect(() => {
    const handleError = () => setHasKeyError(true);
    window.addEventListener('dodo-key-error', handleError);
    return () => window.removeEventListener('dodo-key-error', handleError);
  }, []);

  if (loading) return null;

  const isTestMode = !isLive;
  const isKeyRestricted = isLive && (user?.dodoKeyError === 'MISSING_KEY' || user?.dodoKeyError === 'INVALID_KEY' || hasKeyError);

  if (requireLive && isTestMode) {
    return <RestrictionView type="test_mode" refreshUser={refreshUser} overrideTitle={overrideTitle} overrideDesc={overrideDesc} />;
  }

  if (isKeyRestricted) {
    return (
      <RestrictionView
        type={user?.dodoKeyError === 'INVALID_KEY' || hasKeyError ? 'invalid_key' : 'missing_key'}
        refreshUser={refreshUser}
        overrideTitle={overrideTitle}
        overrideDesc={overrideDesc}
      />
    );
  }

  return <>{children}</>;
};

export default LiveModeGuard;
