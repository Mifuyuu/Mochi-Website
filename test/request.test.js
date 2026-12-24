import assert from "node:assert/strict";
import { test } from "node:test";

import { POST } from "../api/request.js";

const send = (body, type = "application/json") =>
  POST(new Request("https://x/api/request", { method: "POST", headers: { "content-type": type }, body }));

// None of these reaches the storage, which is not there in a test: that would be a 503.
test("only whole addresses from the page itself are taken", async () => {
  for (const email of ["", "mali", "mali@gmail", "a b@gmail.com", "<a>@gmail.com", `${"a".repeat(250)}@gmail.com`, 7, null]) {
    assert.equal((await send(JSON.stringify({ email }))).status, 400, String(email));
  }
  assert.equal((await send("not json")).status, 400);
  assert.equal((await send(JSON.stringify({ email: "a@b.com", more: "x".repeat(2000) }))).status, 400);
  assert.equal((await send(JSON.stringify({ email: "a@b.com" }), "text/plain")).status, 415);
  // A robot is not told.
  assert.equal((await send(JSON.stringify({ email: "a@b.com", website: "http://spam.example" }))).status, 200);
});
