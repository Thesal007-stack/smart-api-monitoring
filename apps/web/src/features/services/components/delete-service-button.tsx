"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDeleteService } from "@/features/services/hooks/use-delete-service";
import { dangerButtonClass } from "@/features/services/lib/service-form-shared";
import { apolloErrorMessage } from "@/shared/lib/form-errors";

type DeleteServiceButtonProps = {
  serviceId: string;
  serviceName: string;
  /** After delete; default redirects to the services list. */
  onDeleted?: () => void;
  className?: string;
};

export function DeleteServiceButton({
  serviceId,
  serviceName,
  onDeleted,
  className,
}: DeleteServiceButtonProps) {
  const router = useRouter();
  const [deleteService, { loading }] = useDeleteService();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleDelete() {
    setErrorMessage(null);
    const confirmed = window.confirm(
      `Delete "${serviceName}"? Monitoring history for this service will be removed. This cannot be undone.`,
    );
    if (!confirmed) {
      return;
    }

    try {
      const { data } = await deleteService({ variables: { id: serviceId } });
      if (data?.deleteService !== true) {
        setErrorMessage("Delete failed.");
        return;
      }
      if (onDeleted) {
        onDeleted();
      } else {
        router.push("/dashboard/services");
        router.refresh();
      }
    } catch (error) {
      setErrorMessage(apolloErrorMessage(error));
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => void handleDelete()}
        disabled={loading}
        className={className ?? dangerButtonClass}
      >
        {loading ? "Deleting…" : "Delete service"}
      </button>
      {errorMessage ? (
        <span className="text-xs text-[var(--acme-danger)]" role="alert">
          {errorMessage}
        </span>
      ) : null}
    </span>
  );
}