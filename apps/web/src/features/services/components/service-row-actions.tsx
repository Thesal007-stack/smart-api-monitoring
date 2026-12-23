"use client";

import Link from "next/link";
import { useDeleteService } from "@/features/services/hooks/use-delete-service";
import { apolloErrorMessage } from "@/shared/lib/form-errors";
import { useState } from "react";

type ServiceRowActionsProps = {
  serviceId: string;
  serviceName: string;
};

export function ServiceRowActions({ serviceId, serviceName }: ServiceRowActionsProps) {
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
      }
    } catch (error) {
      setErrorMessage(apolloErrorMessage(error));
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <span className="flex flex-wrap items-center gap-3">
        <Link href={`/dashboard/services/${serviceId}`} className="acme-link text-sm">
          View
        </Link>
        <Link href={`/dashboard/services/${serviceId}/edit`} className="acme-link text-sm">
          Edit
        </Link>
        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={loading}
          className="text-sm font-medium text-[var(--acme-danger)] underline-offset-4 hover:underline disabled:opacity-60"
        >
          {loading ? "Deleting…" : "Delete"}
        </button>
      </span>
      {errorMessage ? (
        <span className="text-xs text-[var(--acme-danger)]" role="alert">
          {errorMessage}
        </span>
      ) : null}
    </div>
  );
}