// Who asked to try Mochi, first come first. Run it with `npm run requests`.
import { get, list } from "@vercel/blob";

const all = [];
let cursor;
do {
  const page = await list({ prefix: "requests/", cursor });
  cursor = page.cursor;
  for (const { pathname } of page.blobs) {
    const file = await get(pathname, { access: "private", useCache: false });
    if (file?.stream) all.push(await new Response(file.stream).json());
  }
} while (cursor);
all.sort((a, b) => a.asked.localeCompare(b.asked));
for (const { email, asked } of all) console.log(asked.slice(0, 10), email);
console.log(`${all.length} in all`);
