// Serves the built site from ./out, like a static host would.
// Usage: npm run build && npm run preview   (then open http://localhost:4173)
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const ROOT = "out";
const PORT = Number(process.env.PORT) || 4173;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

if (!existsSync(ROOT)) {
  console.error("No 'out' folder. Run `npm run build` first.");
  process.exit(1);
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(ROOT, path);

  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!url.pathname.endsWith("/")) {
      res.writeHead(308, { Location: url.pathname + "/" + url.search }).end();
      return;
    }
    file = join(file, "index.html");
  }

  let status = 200;
  if (!existsSync(file)) {
    file = join(ROOT, "404.html");
    status = 404;
  }

  const headers = { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" };
  if (url.pathname === "/sw.js") headers["Cache-Control"] = "no-cache";
  res.writeHead(status, headers).end(readFileSync(file));
}).listen(PORT, () => console.log(`Memory Lane running at http://localhost:${PORT}`));
