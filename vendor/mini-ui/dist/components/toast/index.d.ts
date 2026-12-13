export { default as Toast } from './Toast.vue';
export type { ToastProps, ToastType } from './types';
export { createToast } from './createToast';
export declare const toast: {
    success: (message: string, duration?: number) => () => void;
    error: (message: string, duration?: number) => () => void;
    warning: (message: string, duration?: number) => () => void;
    info: (message: string, duration?: number) => () => void;
};
