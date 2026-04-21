import React from 'react';

const join = (...classes) => classes.filter(Boolean).join(' ');

export const Card = ({ className = '', ...props }) => (
    <div className={join('rounded-3xl border border-slate-200 bg-white shadow-sm', className)} {...props} />
);

export const CardHeader = ({ className = '', ...props }) => (
    <div className={join('flex flex-col gap-2 p-6', className)} {...props} />
);

export const CardTitle = ({ className = '', ...props }) => (
    <h3 className={join('text-xl font-bold text-slate-900', className)} {...props} />
);

export const CardDescription = ({ className = '', ...props }) => (
    <p className={join('text-sm text-slate-500', className)} {...props} />
);

export const CardContent = ({ className = '', ...props }) => (
    <div className={join('p-6 pt-0', className)} {...props} />
);
