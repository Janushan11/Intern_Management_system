import React, { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';

const DialogContext = createContext(null);

export const Dialog = ({ children, open = false, onOpenChange = () => {} }) => (
    <DialogContext.Provider value={{ open, onOpenChange }}>
        {children}
    </DialogContext.Provider>
);

export const DialogTrigger = ({ children, asChild = false }) => {
    const { onOpenChange } = useContext(DialogContext);
    if (asChild && React.isValidElement(children)) {
        return React.cloneElement(children, {
            onClick: (event) => {
                children.props.onClick?.(event);
                onOpenChange(true);
            },
        });
    }

    return <button type="button" onClick={() => onOpenChange(true)}>{children}</button>;
};

export const DialogContent = ({ children, className = '' }) => {
    const { open, onOpenChange } = useContext(DialogContext);
    if (!open) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
            <div className={`relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl ${className}`.trim()}>
                <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    x
                </button>
                {children}
            </div>
        </div>,
        document.body,
    );
};

export const DialogHeader = ({ className = '', ...props }) => (
    <div className={`mb-4 flex flex-col gap-2 ${className}`.trim()} {...props} />
);

export const DialogTitle = ({ className = '', ...props }) => (
    <h3 className={`text-xl font-bold text-slate-900 ${className}`.trim()} {...props} />
);

export const DialogDescription = ({ className = '', ...props }) => (
    <p className={`text-sm text-slate-500 ${className}`.trim()} {...props} />
);
