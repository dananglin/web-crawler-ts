import { expect, test } from 'vitest'
import { normalizeURL } from "./crawl.ts"

test("Test normalizing URLs", () => {
  const expectedNormalizedURL: string = "www.boot.dev/blog/path"

  expect(normalizeURL("https://www.boot.dev/blog/path")).toBe(expectedNormalizedURL)
  expect(normalizeURL("http://www.boot.dev/blog/path")).toBe(expectedNormalizedURL)
  expect(normalizeURL("https://www.boot.dev/blog/path/")).toBe(expectedNormalizedURL)
  expect(normalizeURL("https://www.boot.dev:443/blog/path")).toBe(expectedNormalizedURL)
  expect(normalizeURL("http://www.boot.dev:80/blog/path/")).toBe(expectedNormalizedURL)
})
