import { describe, expect, it } from "vitest";
import { CheckoutService } from "./idempotency";
import { applyOptimisticToggle } from "./optimistic";
import { retryWithBackoff } from "./retry";
import { staleWhileRevalidate } from "./stale-revalidate";

describe("fullstack reliability scenarios", () => {
  it("recovers from a transient failure with retry", async () => {
    const delays: number[] = [];
    let attempts = 0;

    const result = await retryWithBackoff(
      async () => {
        attempts += 1;
        if (attempts < 3) throw new Error("temporary failure");
        return "ok";
      },
      { attempts: 3, baseDelayMs: 100, sleep: async (ms) => void delays.push(ms) },
    );

    expect(result).toBe("ok");
    expect(delays).toEqual([100, 200]);
  });

  it("returns the same checkout result for duplicate idempotency keys", () => {
    const service = new CheckoutService();

    const first = service.checkout("request-1");
    const second = service.checkout("request-1");

    expect(second).toEqual(first);
    expect(service.createdOrders).toBe(1);
  });

  it("rolls back optimistic state when the server save fails", async () => {
    const todos = [{ id: "todo-1", title: "Ship lab", completed: false }];
    const result = await applyOptimisticToggle(todos, "todo-1", async () => {
      throw new Error("save failed");
    });

    expect(result.rolledBack).toBe(true);
    expect(result.todos[0].completed).toBe(false);
  });

  it("serves stale data immediately and refreshes in the background", async () => {
    const cache = new Map([["dashboard", { value: "old", fetchedAt: 0 }]]);
    const result = await staleWhileRevalidate({
      cache,
      key: "dashboard",
      now: 5000,
      maxAgeMs: 1000,
      fetchFresh: async () => "fresh",
    });

    expect(result.value).toBe("old");
    expect(result.stale).toBe(true);
    await expect(result.refresh).resolves.toBe("fresh");
    expect(cache.get("dashboard")?.value).toBe("fresh");
  });
});
