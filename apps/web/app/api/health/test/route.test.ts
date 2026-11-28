import { describe, expect, it } from "vitest";

import { GET } from "../route";

describe("health route without a database", () => {
  it("reports unavailable when the database cannot be reached", async () => {
    const response = await GET();

    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toStrictEqual({
      status: "unavailable",
    });
  });
});
