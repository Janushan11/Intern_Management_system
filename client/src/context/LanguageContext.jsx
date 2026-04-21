import { createContext, useContext, useMemo } from 'react';
import { useAdminPreferences } from './AdminPreferencesContext';
import en from '../i18n/en.json';
import ta from '../i18n/ta.json';
import si from '../i18n/si.json';

const LanguageContext = createContext(null);
const dictionaries = { en, ta, si };

export const LanguageProvider = ({ children }) => {
    const { preferences, savePreferences } = useAdminPreferences();
    const language = preferences?.language || 'en';

    const value = useMemo(() => {
        const dictionary = dictionaries[language] || dictionaries.en;
        const t = (key, fallback = '') => dictionary[key] || dictionaries.en[key] || fallback || key;

        return {
            language,
            setLanguage: (nextLanguage) => savePreferences({ language: nextLanguage }),
            t,
        };
    }, [language, savePreferences]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
