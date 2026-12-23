import { expect, test } from "@playwright/test";
import { startSession } from "./helpers";

const toNumber = (text: string) =>
  Number(text.replace(/[^\d,]/g, "").replace(",", "."));

test("shows the same total in the summary and in the last chart point", async ({
  page,
}) => {
  await startSession(page);
  await page.clock.setFixedTime(new Date());
  await page.goto("/investimentos");

  const summary = page
    .getByText("Valor atual dos investimentos")
    .locator("xpath=following-sibling::p[1]");
  await expect(summary).toHaveText(/R\$\s[\d.]+,\d{2}/);

  const points = page.locator(".recharts-line-dot");
  await expect(points).toHaveCount(6);
  const lastPoint = await points.last().boundingBox();
  if (!lastPoint) throw new Error("The chart has no last point");
  await page.mouse.move(
    lastPoint.x + lastPoint.width / 2,
    lastPoint.y + lastPoint.height / 2
  );

  const tooltip = page
    .locator(".recharts-tooltip-item-value")
    .filter({ visible: true });
  await expect(tooltip).toHaveText(/R\$/);

  expect(toNumber(await tooltip.innerText())).toBe(
    toNumber(await summary.innerText())
  );
});
