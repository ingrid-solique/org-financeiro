import { useEffect, useRef } from 'react';
import { Toast } from 'primereact/toast';
import type { ToastMessage } from 'primereact/toast';

type NotifyFn = (message: ToastMessage) => void;

let notifyFn: NotifyFn | null = null;

export function notify(message: ToastMessage) {
  notifyFn?.(message);
}

export function ToastHost() {
  const toastRef = useRef<Toast>(null);

  useEffect(() => {
    notifyFn = (message: ToastMessage) => toastRef.current?.show(message);
    return () => {
      notifyFn = null;
    };
  }, []);

  return <Toast ref={toastRef} position="bottom-center" />;
}
