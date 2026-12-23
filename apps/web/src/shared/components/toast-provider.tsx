"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ToastVariant = "info" | "success" | "danger";

export type ToastInput = {
  title: string;
  message?: string;
  variant?: ToastVariant;
  href?: string;
  durationMs?: number;
};

type ToastRecord = ToastInput & { id: string };

type ToastContextValue = {
  pushToast: (input: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION_MS = 6_000;

function toastClassName(variant: ToastVariant): string {
  if (variant === "danger") {
    return "acme-toast acme-toast--danger";
  }
  if (variant === "success") {
    return "acme-toast acme-toast--success";
  }
  return "acme-toast";
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback((input: ToastInput) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `toast-${Date.now()}`;
    const record: ToastRecord = {
      id,
      variant: input.variant ?? "info",
      durationMs: input.durationMs ?? DEFAULT_DURATION_MS,
      ...input,
    };
    setToasts((current) => [...current, record]);
  }, []);

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="acme-toast-stack" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(
      () => onDismiss(toast.id),
      toast.durationMs ?? DEFAULT_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.durationMs, toast.id]);

  const variant = toast.variant ?? "info";

  return (
    <div className={toastClassName(variant)} role="status">
      <div>
        <p className="acme-toast__title">{toast.title}</p>
        {toast.message ? <p className="acme-toast__message">{toast.message}</p> : null}
      </div>
      <div className="acme-toast__actions">
        {toast.href ? (
          <Link href={toast.href} className="acme-toast__link">
            View service
          </Link>
        ) : null}
        <button type="button" className="acme-toast__dismiss" onClick={() => onDismiss(toast.id)}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}