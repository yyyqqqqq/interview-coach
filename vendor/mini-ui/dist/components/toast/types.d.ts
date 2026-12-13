export type ToastType = 'success' | 'error' | 'warning' | 'info';
export type ToastProps = {
    message: string;
    type?: ToastType;
    duration?: number;
};
