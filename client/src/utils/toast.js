import React from 'react';
import { toast } from 'react-toastify';

const DEFAULT_OPTIONS = {
    position: 'top-right',
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
};

const ToastContent = ({ title, message }) => (
    React.createElement(
        'div',
        { className: 'app-toast' },
        React.createElement('div', { className: 'app-toast__accent' }),
        React.createElement(
            'div',
            { className: 'app-toast__content' },
            React.createElement('p', { className: 'app-toast__title' }, title),
            React.createElement('p', { className: 'app-toast__message' }, message || title)
        )
    )
);

const buildContent = (title, message) => React.createElement(ToastContent, { title, message });

const showToast = (variant, message, title, options = {}) =>
    toast[variant](buildContent(title, message), {
        ...DEFAULT_OPTIONS,
        ...options,
    });

export const notifySuccess = (message, title = 'Success', options) =>
    showToast('success', message, title, options);

export const notifyError = (message, title = 'Something went wrong', options) =>
    showToast('error', message, title, options);

export const notifyInfo = (message, title = 'Heads up', options) =>
    showToast('info', message, title, options);

export const notifyWarning = (message, title = 'Attention', options) =>
    showToast('warning', message, title, options);

export const notifyLoading = (message, title = 'Please wait', options) =>
    toast.loading(buildContent(title, message), {
        ...DEFAULT_OPTIONS,
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        ...options,
    });

export const updateToast = (toastId, variant, message, title, options = {}) =>
    toast.update(toastId, {
        render: buildContent(title, message),
        type: variant,
        isLoading: false,
        autoClose: DEFAULT_OPTIONS.autoClose,
        ...options,
    });

export const updateToastToSuccess = (toastId, message, title = 'Success', options) =>
    updateToast(toastId, 'success', message, title, options);

export const updateToastToError = (toastId, message, title = 'Error', options) =>
    updateToast(toastId, 'error', message, title, options);

export const dismissToast = (toastId) => toast.dismiss(toastId);

export const notifyByType = (message, type = 'default', title, options) => {
    if (type === 'success') return notifySuccess(message, title || 'Success', options);
    if (type === 'error') return notifyError(message, title || 'Action failed', options);
    if (type === 'info') return notifyInfo(message, title || 'Heads up', options);
    if (type === 'warning') return notifyWarning(message, title || 'Attention', options);

    return toast(buildContent(title || 'Notice', message), {
        ...DEFAULT_OPTIONS,
        ...options,
    });
};

export const appToast = {
    success: notifySuccess,
    error: notifyError,
    info: notifyInfo,
    warning: notifyWarning,
    loading: notifyLoading,
    update: updateToast,
    updateSuccess: updateToastToSuccess,
    updateError: updateToastToError,
    dismiss: dismissToast,
    show: notifyByType,
};

export default appToast;
