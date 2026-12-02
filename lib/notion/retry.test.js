import { describe, expect, it, vi } from "vitest";

import { retryOnce } from "./retry";

describe("retryOnce", () => {
  it("tries again after a network error", async () => {
    const read = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValueOnce("ok");

    await expect(retryOnce(read)).resolves.toBe("ok");
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("doesn't retry other errors", async () => {
    const read = vi.fn().mockRejectedValue(new Error("must be an SVG file"));

    await expect(retryOnce(read)).rejects.toThrow("must be an SVG file");
    expect(read).toHaveBeenCalledTimes(1);
  });
});
