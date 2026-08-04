import { spawnSync } from "node:child_process";
import path from "node:path";

const vitest = path.join(process.cwd(), "node_modules", "vitest", "vitest.mjs");
const controls = [
  {
    detector: "restricted-field",
    target: "tests/acceptance/restricted-field.control.test.ts",
  },
  {
    detector: "idempotency",
    target: "tests/acceptance/idempotency-replay.control.test.ts",
  },
];

function run(label, disabledDetector, target) {
  const result = spawnSync(
    process.execPath,
    [vitest, "run", target, "--reporter=dot"],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      env: { ...process.env, FIDO_TEST_DISABLE_DETECTOR: disabledDetector },
    },
  );
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  return {
    label,
    disabledDetector: disabledDetector || null,
    exitCode: result.status,
  };
}

const proofs = controls.map(({ detector, target }) => {
  const mutant = run("mutant-disabled", detector, target);
  if (mutant.exitCode === null || mutant.exitCode === 0) {
    process.stderr.write(
      `MUTATION_PROOF=FAIL ${detector} disabled but control stayed green\n`,
    );
    process.exit(1);
  }

  const restoredOne = run("restored-1", "", target);
  const restoredTwo = run("restored-2", "", target);
  if (restoredOne.exitCode !== 0 || restoredTwo.exitCode !== 0) {
    process.stderr.write(
      `MUTATION_PROOF=FAIL ${detector} did not pass twice after restore\n`,
    );
    process.exit(1);
  }

  return { detector, target, mutant, restored: [restoredOne, restoredTwo] };
});

process.stdout.write(
  `${JSON.stringify({ proofs, result: "ALL_MUTANTS_KILLED_RESTORED_PASS_TWICE" })}\n`,
);
