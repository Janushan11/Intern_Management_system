import React from 'react';

export const Switch = React.forwardRef(({ checked = false, onCheckedChange, className = '', ...props }, ref) => (
    <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onCheckedChange?.(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked ? 'bg-teal-600' : 'bg-slate-300'} ${className}`.trim()}
        {...props}
    >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? 'translate-x-5' : 'translate-x-1'}`} />
    </button>
));

Switch.displayName = 'Switch';
