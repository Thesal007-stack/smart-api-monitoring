"use client";

import {
  SERVICE_INTERVAL_SECONDS_DEFAULT,
  SERVICE_TIMEOUT_MS_DEFAULT,
  ServiceType,
  createServiceSchema,
} from "@acme/contracts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DeleteServiceButton } from "@/features/services/components/delete-service-button";
import { useUpdateService } from "@/features/services/hooks/use-update-service";
import { gqlTypeToContract } from "@/features/services/lib/gql-service-type";
import {
  HTTP_METHODS,
  buildServiceCandidateFromForm,
  buttonClass,
  fieldClass,
  formatHeadersForInput,
  labelClass,
} from "@/features/services/lib/service-form-shared";
import { toGqlUpdateServiceInput } from "@/features/services/lib/to-gql-update-input";
import type { ServiceDetailQuery } from "@/gql/graphql";
import { apolloErrorMessage, formatZodError } from "@/shared/lib/form-errors";

type EditServiceFormProps = {
  service: ServiceDetailQuery["service"];
};

export function EditServiceForm({ service }: EditServiceFormProps) {
  const router = useRouter();
  const [updateService, { loading }] = useUpdateService(service.id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [serviceType, setServiceType] = useState<ServiceType>(() => gqlTypeToContract(service.type));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const form = new FormData(event.currentTarget);
    const candidate = buildServiceCandidateFromForm(form, serviceType);
    if ("error" in candidate) {
      setErrorMessage(candidate.error);
      return;
    }

    const parsed = createServiceSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMessage(formatZodError(parsed.error));
      return;
    }

    try {
      const { data } = await updateService({
        variables: { id: service.id, input: toGqlUpdateServiceInput(parsed.data) },
      });
      if (!data?.updateService?.id) {
        setErrorMessage("Update succeeded but no service was returned.");
        return;
      }
      router.push("/dashboard/services");
      router.refresh();
    } catch (error) {
      setErrorMessage(apolloErrorMessage(error));
    }
  }

  const headersDefault = formatHeadersForInput(service.headersJson);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage ? (
        <p className="acme-callout-error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <section className="acme-section">
        <h2 className="acme-section__title">
          Basics
        </h2>
        <div className="space-y-1.5">
          <label htmlFor="service-name" className={labelClass}>
            Name
          </label>
          <input
            id="service-name"
            name="name"
            type="text"
            required
            maxLength={200}
            defaultValue={service.name}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <span className={labelClass}>Type</span>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground/85">
              <input
                type="radio"
                name="type"
                value={ServiceType.REST}
                checked={serviceType === ServiceType.REST}
                onChange={() => setServiceType(ServiceType.REST)}
              />
              REST
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground/85">
              <input
                type="radio"
                name="type"
                value={ServiceType.GRAPHQL}
                checked={serviceType === ServiceType.GRAPHQL}
                onChange={() => setServiceType(ServiceType.GRAPHQL)}
              />
              GraphQL
            </label>
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="service-url" className={labelClass}>
            URL
          </label>
          <input
            id="service-url"
            name="url"
            type="url"
            required
            defaultValue={service.url}
            className={fieldClass}
          />
        </div>
      </section>

      <section className="acme-section">
        <h2 className="acme-section__title">
          {serviceType === ServiceType.REST ? "REST probe" : "GraphQL probe"}
        </h2>
        {serviceType === ServiceType.REST ? (
          <>
            <div className="space-y-1.5">
              <label htmlFor="service-method" className={labelClass}>
                HTTP method
              </label>
              <select
                id="service-method"
                name="method"
                defaultValue={service.method}
                className={fieldClass}
              >
                {HTTP_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="service-body" className={labelClass}>
                Request body (optional)
              </label>
              <textarea
                id="service-body"
                name="body"
                rows={4}
                defaultValue={service.body ?? ""}
                className={`${fieldClass} font-mono text-xs`}
              />
            </div>
          </>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor="service-graphql-query" className={labelClass}>
              GraphQL query
            </label>
            <textarea
              id="service-graphql-query"
              name="graphqlQuery"
              rows={8}
              required
              defaultValue={service.graphqlQuery ?? ""}
              className={`${fieldClass} font-mono text-xs`}
            />
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="service-headers" className={labelClass}>
            Headers (optional JSON)
          </label>
          <textarea
            id="service-headers"
            name="headersJson"
            rows={3}
            defaultValue={headersDefault}
            className={`${fieldClass} font-mono text-xs`}
          />
        </div>
      </section>

      <section className="acme-section">
        <h2 className="acme-section__title">
          Schedule
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="service-interval" className={labelClass}>
              Check interval (seconds)
            </label>
            <input
              id="service-interval"
              name="intervalSeconds"
              type="number"
              min={10}
              defaultValue={service.intervalSeconds ?? SERVICE_INTERVAL_SECONDS_DEFAULT}
              className={fieldClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="service-timeout" className={labelClass}>
              Timeout (ms)
            </label>
            <input
              id="service-timeout"
              name="timeoutMs"
              type="number"
              min={1000}
              defaultValue={service.timeoutMs ?? SERVICE_TIMEOUT_MS_DEFAULT}
              className={fieldClass}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-foreground/85">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={service.isActive}
            className="size-3.5 rounded border-acme-surface-border accent-[var(--acme-accent)]"
          />
          Active (monitoring enabled)
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Saving…" : "Save changes"}
        </button>
        <Link href="/dashboard/services" className="acme-link text-sm">
          Cancel
        </Link>
      </div>

      <section className="acme-section acme-section--danger">
        <h2 className="acme-section__title text-[var(--acme-danger)]">Danger zone</h2>
        <p className="text-sm text-acme-muted">
          Permanently remove this service and its monitoring configuration.
        </p>
        <div className="mt-3">
          <DeleteServiceButton serviceId={service.id} serviceName={service.name} />
        </div>
      </section>
    </form>
  );
}