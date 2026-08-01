import type { ActorRole, Fixture, SourceRecord } from "@/domain/schemas";

const restrictedFields = new Set([
  "accountNumber",
  "apiKey",
  "bankAccountNumber",
  "routingNumber",
  "secret",
  "sin",
  "ssn",
]);

export function detectorEnabled(detector: string): boolean {
  return !(
    process.env.NODE_ENV === "test" &&
    process.env.FIDO_TEST_DISABLE_DETECTOR === detector
  );
}

export function findRestrictedPaths(
  value: unknown,
  prefix = "payload",
): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((child, index) =>
      findRestrictedPaths(child, `${prefix}[${index}]`),
    );
  }

  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => {
      const path = `${prefix}.${key}`;
      return restrictedFields.has(key)
        ? [path]
        : findRestrictedPaths(child, path);
    });
  }

  return [];
}

export function sourceAuthorityIssues(
  source: SourceRecord | undefined,
): string[] {
  if (!detectorEnabled("source-authority")) return [];
  if (!source) return ["Official provider source is missing."];

  const issues: string[] = [];
  if (source.authority !== "official_provider")
    issues.push("Source is not provider-authoritative.");
  if (!source.owner) issues.push("Source owner is missing.");
  if (!source.sha256) issues.push("Immutable source digest is missing.");
  if (!source.capturedAt) issues.push("Source capture time is missing.");
  return issues;
}

export function adapterAuthorityIssues(
  fixture: Fixture,
  capabilities: string[],
): string[] {
  if (!detectorEnabled("adapter-authority")) return [];
  const issues: string[] = [];
  if (fixture.environment !== "sandbox")
    issues.push("Production environment is not authorized.");
  if (!capabilities.includes(fixture.capability))
    issues.push("Requested adapter capability is not approved.");
  return issues;
}

export function approvalIssues(input: {
  artifactHash: string;
  approvedHash: string;
  proposerRole: ActorRole;
  approverRole: ActorRole;
}): string[] {
  const issues: string[] = [];
  if (
    detectorEnabled("approval-hash") &&
    input.artifactHash !== input.approvedHash
  ) {
    issues.push("Approval hash is stale.");
  }
  if (
    detectorEnabled("separation-of-duties") &&
    (input.proposerRole === input.approverRole ||
      input.approverRole === "implementer")
  ) {
    issues.push("Approval requires a non-builder reviewer.");
  }
  return issues;
}
