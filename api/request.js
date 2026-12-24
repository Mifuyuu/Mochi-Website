import { createHash } from "node:crypto";

import { del, put } from "@vercel/blob";

const answer = (status, message) => Response.json({ message }, { status });

/** Each address has a file of its own, so asking twice changes nothing. The name does not tell the address. */
const file = (email) => `requests/${createHash("sha256").update(email).digest("hex")}.json`;

/** The address in a request, or the answer to one without. */
async function read(request) {
  // Another website cannot send this type without asking first, and is not allowed.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, "Not understood.");
  const text = await request.text();
  let body;
  try {
    body = text.length < 1000 && JSON.parse(text);
  } catch {
    // Told below.
  }
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@<>"(),:;\\]+@[^\s@<>"(),:;\\]+\.[a-z0-9-]{2,}$/.test(email)) {
    return answer(400, "Enter a full email address, such as name@gmail.com.");
  }
  // People do not see this field, but programs fill it in.
  return { email, robot: !!body.website };
}

async function handle(request, act) {
  const asked = await read(request);
  if (asked instanceof Response) return asked;
  try {
    if (!asked.robot) await act(asked.email);
    return answer(200, "Done.");
  } catch (error) {
    // Without the address.
    console.error("the list could not be changed:", error?.name, error?.message);
    return answer(503, "Your request could not be saved. Try again in a few minutes.");
  }
}

export const POST = (request) =>
  handle(request, (email) =>
    put(file(email), JSON.stringify({ email, asked: new Date().toISOString() }), {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json",
    }),
  );

export const DELETE = (request) => handle(request, (email) => del(file(email)));
