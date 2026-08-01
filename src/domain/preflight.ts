export type PreflightDecision = "SANDBOX_ACCEPTED" | "BLOCKED_RESTRICTED_FIELD";

export interface PreflightInput {
  payload: Record<string, unknown>;
}

export interface PreflightResult {
  decision: PreflightDecision;
  adapterCallCount: number;
}

const restrictedFields = new Set([
  "accountNumber",
  "apiKey",
  "bankAccountNumber",
  "routingNumber",
  "secret",
  "sin",
  "ssn",
]);

function containsRestrictedField(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(containsRestrictedField);
  }

  if (value !== null && typeof value === "object") {
    return Object.entries(value).some(
      ([key, child]) =>
        restrictedFields.has(key) || containsRestrictedField(child),
    );
  }

  return false;
}

function restrictedFieldDetectorEnabled(): boolean {
  return !(
    process.env.NODE_ENV === "test" &&
    process.env.FIDO_TEST_DISABLE_DETECTOR === "restricted-field"
  );
}

export function runPreflight(input: PreflightInput): PreflightResult {
  if (
    restrictedFieldDetectorEnabled() &&
    containsRestrictedField(input.payload)
  ) {
    return { decision: "BLOCKED_RESTRICTED_FIELD", adapterCallCount: 0 };
  }

  return { decision: "SANDBOX_ACCEPTED", adapterCallCount: 1 };
}
