import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { db } from "../src/lib/db";
test("手机阅读与搜索", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  await page.getByRole("button", { name: "搜索文章" }).click();
  await page.getByLabel("关键词").fill("PostgreSQL");
  await page.getByLabel("关键词").press("Enter");
  await page.locator(".item").first().click();
  await expect(page.locator("article h1")).toContainText("PostgreSQL");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
test("草稿隔离、预览、发布、更新和撤稿", async ({ page, browser, baseURL }) => {
  test.skip(!process.env.ADMIN_PASSWORD, "需要测试用站长密码");
  const anon = await browser.newPage({ baseURL });
  const title = "e2e-" + randomUUID();
  let postId = "";
  try {
    await anon.goto("/admin");
    await expect(anon).toHaveURL(/admin\/login/);
    await page.goto("/admin/login");
    await page.getByLabel("站长邮箱").fill(process.env.ADMIN_EMAIL!);
    await page
      .getByLabel("密码", { exact: true })
      .fill(process.env.ADMIN_PASSWORD!);
    await page.locator("button[type=submit]").click();
    await page.getByText("写文章", { exact: true }).click();
    await page.getByPlaceholder("文章标题").fill(title);
    await page.locator(".ProseMirror").fill("第一版正文");
    await expect(page.getByRole("status")).toHaveText("草稿已保存", {
      timeout: 15000,
    });
    postId = page.url().split("/").pop()!;
    const post = await db.post.findUniqueOrThrow({ where: { id: postId } });
    const url = "/posts/" + post.slug;
    // A second tab holds the first draft while the original tab publishes.
    const stale = await page.context().newPage();
    await stale.goto("/admin/" + postId);
    await expect(stale.getByPlaceholder("文章标题")).toHaveValue(title);
    expect((await anon.goto(url))?.status()).toBe(404);
    await anon.goto("/admin/" + postId + "/preview");
    await expect(anon).toHaveURL(/admin\/login/);
    const preview = page.waitForEvent("popup");
    await page.locator('a[target="_blank"]').click();
    const tab = await preview;
    await expect(tab.locator(".prose")).toContainText("第一版正文");
    await tab.close();
    await page.getByText("发布文章", { exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("已发布");
    await stale.getByPlaceholder("文章标题").fill(title + "冲突");
    await stale.getByText("保存草稿", { exact: true }).click();
    await expect(stale.getByText(/已在其他窗口更新/)).toBeVisible();
    await stale.close();
    await anon.goto(url);
    await expect(anon.locator("article h1")).toHaveText(title);
    await page.getByPlaceholder("文章标题").fill(title + "更新");
    await page.getByText("保存草稿", { exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("草稿已保存");
    await anon.reload();
    await expect(anon.locator("article h1")).toHaveText(title);
    await page.getByText("更新发布", { exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("已发布");
    await anon.reload();
    await expect(anon.locator("article h1")).toHaveText(title + "更新");
    await page.getByRole("button", { name: /撤\s*稿/ }).click();
    await page.locator(".ant-popconfirm-buttons .ant-btn-primary").click();
    await expect(page.getByRole("status")).toHaveText("已撤稿");
    expect((await anon.goto(url))?.status()).toBe(404);
  } finally {
    await anon.close();
    await db.post.deleteMany({
      where: { draft: { title: { startsWith: title } } },
    });
  }
});
