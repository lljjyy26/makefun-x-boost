// X Boost entry for make.fun competition: boost-x-daily-20261224-2000
// The entry is the list of four X posts in POSTS.json. Running this file
// validates that list and writes it to /output/POSTS.json (falling back to
// ./output/POSTS.json when /output is not writable, e.g. local runs).

const posts: string[] = [
  "https://x.com/YeeYLbl/status/2136274286902165958",
  "https://x.com/YeeYLbl/status/2136274654826229972",
  "https://x.com/YeeYLbl/status/2136274960708501752",
  "https://x.com/YeeYLbl/status/2136275278523781278",
];

// Revision 1: validate the entry before writing it — at most four posts,
// no duplicates, every URL an X status link, all from the same account.
function validate(list: string[]): void {
  if (list.length === 0 || list.length > 4) {
    throw new Error(`Expected 1-4 posts, got ${list.length}`);
  }
  if (new Set(list).size !== list.length) {
    throw new Error("Posts must be unique");
  }
  const accounts = new Set<string>();
  for (const url of list) {
    const match = url.match(/^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/);
    if (!match) throw new Error(`Not an X status URL: ${url}`);
    accounts.add(match[1].toLowerCase());
  }
  if (accounts.size !== 1) {
    throw new Error(`All posts must come from one account, got: ${[...accounts].join(", ")}`);
  }
}

validate(posts);

// Revision 2: if a POSTS.json sits next to this file (the repository copy),
// cross-check it against the embedded list so the two can never drift apart.
async function crossCheckRepoCopy(): Promise<void> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const candidates = [
    path.join(path.dirname(new URL(import.meta.url).pathname), "POSTS.json"),
    path.join(process.cwd(), "POSTS.json"),
  ];
  for (const candidate of candidates) {
    let raw: string;
    try {
      raw = await fs.readFile(candidate, "utf8");
    } catch {
      continue;
    }
    const parsed = JSON.parse(raw) as { posts?: unknown };
    if (JSON.stringify(parsed.posts) !== JSON.stringify(posts)) {
      throw new Error(`POSTS.json at ${candidate} does not match the embedded list`);
    }
    return;
  }
}

await crossCheckRepoCopy();

const payload = JSON.stringify({ posts }, null, 2) + "\n";

async function writeOutput(): Promise<string> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const dirs = [
    process.env.MAKEFUN_OUTPUT_DIR,
    "/output",
    path.join(process.cwd(), "output"),
  ].filter((dir): dir is string => Boolean(dir));
  for (const dir of dirs) {
    try {
      await fs.mkdir(dir, { recursive: true });
      const file = path.join(dir, "POSTS.json");
      await fs.writeFile(file, payload, "utf8");
      return file;
    } catch {
      // Try the next candidate directory.
    }
  }
  throw new Error("Could not write POSTS.json to /output or ./output");
}

const written = await writeOutput();
console.log(`Wrote ${posts.length} posts to ${written}`);
console.log(payload);
