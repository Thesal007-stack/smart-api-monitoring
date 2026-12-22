"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { EditServiceForm } from "@/features/services/components/edit-service-form";
import { useService } from "@/features/services/hooks/use-service";
import { apolloErrorMessage } from "@/shared/lib/form-errors";

type EditServiceViewProps = {
  serviceId: string;
};

export function EditServiceView({ serviceId }: EditServiceViewProps) {
  const router = useRouter();
  const { data, loading, error } = useService(serviceId);

  useEffect(() => {
    if (!error) {
      return;
    }
    const message = error.message.toLowerCase();
    if (message.includes("unauthorized") || message.includes("unauthenticated")) {
      clearAccessToken();
      router.replace(`/login?redirect=${encodeURIComponent(`/dashboard/services/${serviceId}/edit`)}`);
    }
  }, [error, router, serviceId]);

  if (loading && !data) {
    return (
      <p className="acme-status-muted" role="status">
        Loading service…
      </p>
    );
  }

  if (error) {
    return (
      <p className="acme-callout-error" role="alert">
        {apolloErrorMessage(error)}
      </p>
    );
  }

  const service = data?.service;
  if (!service) {
    return (
      <p className="acme-status-muted">
        Service not found.{" "}
        <Link href="/dashboard/services" className="acme-link">
          Back to list
        </Link>
      </p>
    );
  }

  return <EditServiceForm service={service} />;
}