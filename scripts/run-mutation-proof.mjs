import { spawnSync } from "node:child_process";
import path from "node:path";

const vitest = path.join(process.cwd(), "node_modules", "vitest", "vitest.mjs");
const target = "tests/acceptance/restricted-field.control.test.ts";

function run(label, disabledDetector) {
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

const mutant = run("mutant-disabled", "restricted-field");
if (mutant.exitCode === 0) {
  process.stderr.write(
    "MUTATION_PROOF=FAIL detector disabled but control stayed green\n",
  );
  process.exit(1);
}

const restoredOne = run("restored-1", "");
const restoredTwo = run("restored-2", "");
if (restoredOne.exitCode !== 0 || restoredTwo.exitCode !== 0) {
  process.stderr.write(
    "MUTATION_PROOF=FAIL restored detector did not pass twice\n",
  );
  process.exit(1);
}

process.stdout.write(
  `${JSON.stringify({ mutant, restored: [restoredOne, restoredTwo], result: "MUTANT_KILLED_RESTORED_PASS_TWICE" })}\n`,
);
