import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("source-to-handoff journey proves normal, blocked, and recovery paths", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await page.getByRole("link", { name: /Run the workflow/i }).click();
  await expect(
    page.getByRole("heading", { name: "Source-to-handoff workspace" }),
  ).toBeVisible();

  const good = page
    .getByRole("article")
    .filter({ hasText: "Good sandbox payment" });
  await good.getByRole("button", { name: "Run fixture" }).click();
  await expect(
    page
      .getByTestId("evidence-rail")
      .getByText("SANDBOX_ACCEPTED", { exact: true }),
  ).toBeVisible();

  const restricted = page
    .getByRole("article")
    .filter({ hasText: "Restricted field" });
  await restricted.getByRole("button", { name: "Run fixture" }).click();
  await expect(
    page
      .getByTestId("evidence-rail")
      .getByText("BLOCKED_RESTRICTED_FIELD", { exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("evidence-rail")).toContainText(
    "Adapter calls0",
  );

  const duplicate = page
    .getByRole("article")
    .filter({ hasText: "Duplicate webhook" });
  await duplicate.getByRole("button", { name: "Run fixture" }).click();
  await expect(
    page
      .getByTestId("evidence-rail")
      .getByText("DUPLICATE_NO_EFFECT", { exact: true }),
  ).toBeVisible();

  const timeout = page
    .getByRole("article")
    .filter({ hasText: "Timeout and recovery" });
  await timeout.getByRole("button", { name: "Run fixture" }).click();
  await expect(
    page
      .getByTestId("evidence-rail")
      .getByText("INDETERMINATE", { exact: true }),
  ).toBeVisible();
  await timeout.getByRole("button", { name: "Reconcile safely" }).click();
  await expect(
    page
      .getByTestId("evidence-rail")
      .getByText("RECONCILED_CONFIRMED", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Approve as reviewer" }).click();
  await expect(
    page.getByRole("button", { name: "Exact hash approved" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Run handoff drill" }).click();
  await expect(
    page.getByRole("button", { name: "Ownership accepted" }),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download evidence bundle" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("synthetic-handoff-bundle.json");
  const downloadPath = await download.path();
  expect(downloadPath).not.toBeNull();
  const bundle = JSON.parse(await readFile(downloadPath!, "utf8")) as {
    schemaVersion: string;
    approvedArtifactHash: string;
    receiptChainsValid: boolean;
    evidenceReceiptHashes: string[];
    bundleDigest: string;
  };
  expect(bundle).toMatchObject({
    schemaVersion: "handoff-bundle-v1",
    receiptChainsValid: true,
  });
  expect(bundle.approvedArtifactHash).toMatch(/^[a-f0-9]{64}$/);
  expect(bundle.bundleDigest).toMatch(/^[a-f0-9]{64}$/);
  expect(bundle.evidenceReceiptHashes.length).toBeGreaterThan(0);
  expect(consoleErrors).toEqual([]);
});

test("@a11y home and workspace have no automatically detectable WCAG A/AA violations", async ({
  page,
}) => {
  await page.goto("/");
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.goto("/workspace");
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test("390px viewport reflows without page-level horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/workspace");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(
    page.getByRole("heading", { name: "Source-to-handoff workspace" }),
  ).toBeVisible();
});
