import http from "node:http";
import { Readable } from "node:stream";
import { parseArgs } from "node:util";
import worker from "../dist/server/index.js";
const { values } = parseArgs({
  options: {
    host: { type: "string", default: "127.0.0.1" },
    port: { type: "string", default: process.env.PORT || "4321" },
  },
  strict: false,
});
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://" + req.headers.host);
    const init = { method: req.method, headers: req.headers };
    if (!["GET", "HEAD"].includes(req.method)) {
      init.body = Readable.toWeb(req);
      init.duplex = "half";
    }
    const response = await worker.fetch(new Request(url, init), process.env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    res.writeHead(500);
    res.end("Preview error.");
  }
});
server.listen(Number(values.port), values.host, () =>
  console.log("Preview listening on port " + server.address().port),
);
