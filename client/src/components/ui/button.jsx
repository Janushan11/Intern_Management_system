import React from 'react';

const join = (...classes) => classes.filter(Boolean).join(' ');

const variantClasses = {
    default: 'bg-slate-900 text-white hover:bg-slate-800',
    outline: 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    ghost: 'bg-transparent text-slate-900 hover:bg-slate-100',
    destructive: 'bg-rose-600 text-white hover:bg-rose-700',
};

export const Button = React.forwardRef(({ className = '', variant = 'default', type = 'button', ...props }, ref) => (
    <button
        ref={ref}
        type={type}
        className={join(
            'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
            variantClasses[variant] || variantClasses.default,
            className,
        )}
        {...props}
    />
));

Button.displayName = 'Button';
