export const scenarioCatalog = [
  {
    id: "good-payment",
    label: "Good sandbox payment",
    summary: "One valid synthetic intent becomes one confirmed client effect.",
    fixtureClass: "positive",
  },
  {
    id: "restricted-field",
    label: "Restricted field",
    summary: "A prohibited banking field stops before adapter or model access.",
    fixtureClass: "privacy",
  },
  {
    id: "duplicate-event",
    label: "Duplicate webhook",
    summary:
      "A repeated delivery links to the original operation without a second effect.",
    fixtureClass: "duplicate",
  },
  {
    id: "timeout-after-commit",
    label: "Timeout and recovery",
    summary:
      "An uncertain outcome stays indeterminate until read-only reconciliation.",
    fixtureClass: "recovery",
  },
] as const;
