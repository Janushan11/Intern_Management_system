import React, { createContext, useContext } from 'react';

const RadioGroupContext = createContext(null);

export const RadioGroup = ({ children, value, onValueChange, className = '' }) => (
    <div className={className} role="radiogroup">
        <RadioGroupContext.Provider value={{ value, onValueChange }}>
            {children}
        </RadioGroupContext.Provider>
    </div>
);

export const RadioGroupItem = React.forwardRef(({ value, className = '', ...props }, ref) => {
    const context = useContext(RadioGroupContext);
    const checked = context?.value === value;

    return (
        <input
            ref={ref}
            type="radio"
            checked={checked}
            onChange={() => context?.onValueChange?.(value)}
            className={`h-4 w-4 accent-teal-600 ${className}`.trim()}
            {...props}
        />
    );
});

RadioGroupItem.displayName = 'RadioGroupItem';
