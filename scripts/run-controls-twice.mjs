import { spawnSync } from "node:child_process";
import path from "node:path";

const vitest = path.join(process.cwd(), "node_modules", "vitest", "vitest.mjs");
const target = "tests/acceptance/controls.test.ts";
const runs = [];

for (let attempt = 1; attempt <= 2; attempt += 1) {
  const result = spawnSync(
    process.execPath,
    [vitest, "run", target, "--reporter=dot"],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      env: { ...process.env, FIDO_TEST_DISABLE_DETECTOR: "" },
    },
  );
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  runs.push({ attempt, exitCode: result.status });
  if (result.status !== 0) {
    process.stderr.write(`CONTROL_REPEAT_${attempt}=FAIL\n`);
    process.exit(result.status ?? 1);
  }
}

process.stdout.write(
  `${JSON.stringify({ control: target, runs, result: "PASS_TWICE" })}\n`,
);
