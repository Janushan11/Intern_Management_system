import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const AdminFeaturePlaceholder = () => {
    const { t } = useLanguage();

    return (
        <div className="rounded-[40px] border border-slate-100 bg-white p-10 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600">{t('admin.placeholder.title')}</p>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900">{t('admin.placeholder.title')}</h1>
            <p className="mt-4 max-w-2xl text-sm font-semibold leading-7 text-slate-500">
                {t('admin.placeholder.body')}
            </p>
        </div>
    );
};

export default AdminFeaturePlaceholder;
