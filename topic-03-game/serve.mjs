import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const host = "127.0.0.1";
const port = Number(process.argv[2] ?? 8000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".wav": "audio/wav",
};

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, `http://${host}`);
    const path = pathname === "/" ? "/index.html" : pathname;
    const file = resolve(root, `.${decodeURIComponent(path)}`);
    const type = types[extname(file)];
    if (!file.startsWith(resolve(root) + sep) || !type || !(await stat(file)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    const stream = createReadStream(file);
    stream.once("error", () => response.destroy());
    response.setHeader("Content-Type", type);
    stream.pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

server.listen(port, host, () => {
  console.log(`http://${host}:${server.address().port}/`);
});
