import { test, expect } from "@playwright/test";

test("guest chat keeps a single streamed reply, quota and open thread after reload", async ({
  page,
}) => {
  const person = {
    id: "char",
    name: "Test",
    picture: "",
    scene: "/scenes/nyla.webp",
    category: "Test",
    description: "A test",
  };
  const thread = { id: "chat1", person, updated: "2026-02-01" };
  let joined = false,
    exhausted = false;
  const messages: object[] = [];
  function profile() {
    return {
      username: "Tester",
      guest: true,
      canChat: true,
      subscriber: false,
      quota: {
        remaining: exhausted ? 0 : messages.length ? 9 : 10,
        resetsAt: "2030-01-01T00:00:00Z",
      },
    };
  }
  await page.route("**/api/live", async (route) => {
    const action = route.request().postDataJSON()?.action;
    switch (action) {
      case undefined:
        return route.fulfill({
          json: {
            enabled: true,
            guests: true,
            profile: joined ? profile() : undefined,
          },
        });
      case "guest":
        joined = true;
        return route.fulfill({ json: { profile: profile() } });
      case "recents":
        return route.fulfill({ json: messages.length ? [thread] : [] });
      case "directory":
        return route.fulfill({ json: { items: [person] } });
      case "open":
        return route.fulfill({ json: thread });
      case "history":
        return route.fulfill({ json: { messages } });
      case "send": {
        if (exhausted) return route.fulfill({ status: 429 });
        const base = {
          chatId: thread.id,
          isCompleted: true,
          isFailedCompleting: false,
        };
        messages.push(
          { ...base, id: "a", isFromUser: true, text: "A private message" },
          { ...base, id: "b", isFromUser: false, text: "Hello there" },
        );
        return route.fulfill({
          json: { mine: "a", message: "b", quota: profile().quota },
        });
      }
      case "stream":
        return route.fulfill({
          contentType: "application/x-ndjson",
          body: ["Hello", "Hello there"]
            .map((chunk, i) =>
              JSON.stringify({ chunk, isComplete: i === 1, isFailed: false }),
            )
            .join("\n"),
        });
      default:
        return route.fulfill({ status: 400 });
    }
  });
  await page.goto("/");
  await page.locator(".guest-entry button").click();
  await page.locator(".live .poster").first().click();
  await page.locator(".live textarea").fill("A private message");
  await page.locator(".live .compose button[type=submit]").click();
  await expect(page.locator(".live .bubble.response")).toHaveText(
    "Hello there",
  );
  await expect(page.locator(".live .compose small")).toContainText(
    "Messages left 9",
  );
  exhausted = true;
  await page.locator(".live textarea").fill("Keep this draft");
  await page.locator(".live .compose button[type=submit]").click();
  await expect(page.locator(".live .compose small")).toContainText(
    "Messages left 0",
  );
  await expect(page.locator(".live textarea")).toHaveValue("Keep this draft");
  await expect(page.locator(".live .bubble.mine")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".live .bubble.mine")).toHaveText(
    "A private message",
  );
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "A private message",
  );
});
