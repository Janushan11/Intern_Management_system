import React, { useState } from 'react';
import { useFeatureFlags } from '../context/FeatureFlagContext';
import { useLanguage } from '../context/LanguageContext';
import { notifyError, notifySuccess } from '../utils/toast';

const FeatureFlags = () => {
    const { items, loading, refreshFlags, setFlag } = useFeatureFlags();
    const { t } = useLanguage();
    const [updatingKey, setUpdatingKey] = useState('');

    const handleToggle = async (item) => {
        setUpdatingKey(item.key);
        try {
            await setFlag(item.key, !(item.enabled !== false));
            notifySuccess(`${item.name} updated successfully.`, 'Feature flag saved');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Could not update feature flag.', 'Update failed');
        } finally {
            setUpdatingKey('');
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            <div className="mb-10">
                <h1 className="text-5xl font-black tracking-tighter text-slate-900 uppercase">{t('admin.features.title')}</h1>
                <p className="mt-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{t('admin.features.subtitle')}</p>
            </div>

            <div className="mb-6 flex justify-end">
                <button
                    type="button"
                    onClick={refreshFlags}
                    className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                >
                    {t('admin.features.refresh')}
                </button>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="rounded-[32px] border border-slate-100 bg-white p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400 shadow-sm">
                        Loading feature flags...
                    </div>
                ) : items.length === 0 ? (
                    <div className="rounded-[32px] border border-slate-100 bg-white p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400 shadow-sm">
                        {t('admin.features.empty')}
                    </div>
                ) : (
                    items.map((item) => (
                        <div key={item.key} data-testid={`feature-flag-card-${item.key}`} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-sm">
                            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h2 className="text-2xl font-black tracking-tight text-slate-900">{item.name}</h2>
                                        <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] ${item.enabled !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                            {item.enabled !== false ? t('admin.features.enabled') : t('admin.features.disabled')}
                                        </span>
                                    </div>
                                    <p className="mt-3 text-sm font-semibold leading-7 text-slate-500">{item.description}</p>
                                    <p className="mt-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">{item.key}</p>
                                </div>
                                <button
                                    type="button"
                                    data-testid={`feature-flag-toggle-${item.key}`}
                                    onClick={() => handleToggle(item)}
                                    disabled={updatingKey === item.key}
                                    className={`inline-flex min-w-[180px] items-center justify-center rounded-2xl px-6 py-3.5 text-[10px] font-black uppercase tracking-[0.18em] text-white transition-all ${item.enabled !== false ? 'bg-rose-500 hover:bg-rose-600' : 'bg-teal-500 hover:bg-teal-600'} disabled:cursor-not-allowed disabled:opacity-60`}
                                >
                                    {updatingKey === item.key ? 'Saving...' : t('admin.features.toggle')}
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default FeatureFlags;
