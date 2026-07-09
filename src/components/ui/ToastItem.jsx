import React, { useEffect, useRef } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Toast, ToastClose, ToastTitle, ToastDescription } from '@/components/ui/toast';

const AUTO_DISMISS_MS = 6000;

export default function ToastItem({ id, title, description, action, open, variant }) {
  const { dismiss } = useToast();
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    timerRef.current = setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
  };

  useEffect(() => {
    startTimer();
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Toast
      open={open}
      variant={variant}
      onMouseEnter={clearTimer}
      onMouseLeave={startTimer}
    >
      <div className="grid gap-1">
        {title && <ToastTitle>{title}</ToastTitle>}
        {description && <ToastDescription>{description}</ToastDescription>}
      </div>
      {action}
      <ToastClose onClick={() => dismiss(id)} />
    </Toast>
  );
}