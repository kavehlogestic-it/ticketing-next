import { expect, it } from "vitest";

import { parsePositiveInt } from "@/utils/number";

it.each([
  [undefined, 1],
  ["abc", 1],
  ["-2", 1],
  ["0", 1],
  ["1e9", 1],
  ["101", 1],
  ["7", 7],
])("parsePositiveInt(%s) is %s", (value, expected) => {
  expect(parsePositiveInt(value, 1, 100)).toBe(expected);
});
