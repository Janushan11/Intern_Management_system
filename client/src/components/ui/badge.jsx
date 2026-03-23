import React from 'react';

const variants = {
    default: 'bg-slate-900 text-white',
    secondary: 'bg-slate-100 text-slate-700',
    outline: 'border border-slate-300 bg-white text-slate-700',
};

export const Badge = ({ className = '', variant = 'default', ...props }) => (
    <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${variants[variant] || variants.default} ${className}`.trim()}
        {...props}
    />
);
