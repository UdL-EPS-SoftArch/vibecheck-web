import { strict as assert } from "node:assert";
import { test } from "node:test";
import { normalizeBaseUrl } from "../src/api/halClient";

test("a base URL without a trailing slash is unchanged", () => {
    assert.equal(normalizeBaseUrl("https://vibecheck-api.example"), "https://vibecheck-api.example");
});

test("trailing slashes are removed, so the joined path has one slash", () => {
    const base = normalizeBaseUrl("https://vibecheck-api.example/");
    assert.equal(`${base}/subcategories?size=200`, "https://vibecheck-api.example/subcategories?size=200");
    assert.equal(normalizeBaseUrl("https://vibecheck-api.example///"), "https://vibecheck-api.example");
});

test("surrounding whitespace is removed", () => {
    assert.equal(normalizeBaseUrl("  https://vibecheck-api.example/ \n"), "https://vibecheck-api.example");
});

test("slashes inside the URL are kept", () => {
    assert.equal(normalizeBaseUrl("https://host.example/api/v1/"), "https://host.example/api/v1");
});

test("an empty value stays empty", () => {
    assert.equal(normalizeBaseUrl(""), "");
});
