import { normalizeStr } from "@/utils/methods.utils";

describe("Testing Utils", () => {
  test("Testing normalize str function", () => {
    const input = "MD Rehan";

    const result = normalizeStr(input);

    const expected = "md_rehan";

    expect(result).toBe(expected);
  });
});
