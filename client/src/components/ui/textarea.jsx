import React from 'react';

export const Textarea = React.forwardRef(({ className = '', ...props }, ref) => (
    <textarea
        ref={ref}
        className={`w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 ${className}`.trim()}
        {...props}
    />
));

Textarea.displayName = 'Textarea';
