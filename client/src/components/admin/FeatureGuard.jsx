import React from 'react';
import { Link } from 'react-router-dom';
import { useFeatureFlags } from '../../context/FeatureFlagContext';
import { useLanguage } from '../../context/LanguageContext';

const FeatureGuard = ({ flagKey, children, fallback = null }) => {
    const { isEnabled, loading } = useFeatureFlags();
    const { t } = useLanguage();

    if (loading) {
        return (
            <div className="rounded-[40px] border border-slate-100 bg-white p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400 shadow-sm">
                Loading feature access...
            </div>
        );
    }

    if (isEnabled(flagKey)) {
        return children;
    }

    if (fallback) {
        return fallback;
    }

    return (
        <div className="rounded-[40px] border border-slate-100 bg-white p-10 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">{t('admin.features.disabledTitle')}</p>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900">{t('admin.features.disabledTitle')}</h1>
            <p className="mt-4 max-w-2xl text-sm font-semibold leading-7 text-slate-500">
                {t('admin.features.disabledBody')}
            </p>
            <Link
                to="/admin"
                className="mt-8 inline-flex items-center rounded-2xl bg-slate-900 px-5 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-black"
            >
                {t('admin.features.goBack')}
            </Link>
        </div>
    );
};

export default FeatureGuard;
