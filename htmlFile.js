import http from "node:http";
import * as fs from "node:fs/promises";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { join } from "node:path";

// Create a local server to receive data from
const host = "localhost";
const port = 8080;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const routes = {
  "/": "index.html",
  "/about": "about.html",
  "/contact-me": "contact-me.html",
};

const errorPage = "404.html";

async function loadFiles() {
  const pages = {};

  await Promise.all(
    Object.entries(routes).map(async ([route, file]) => {
      try {
        pages[route] = await fs.readFile(join(__dirname, file), "utf8");
      } catch (err) {
        console.error(`Could not read file ${file}:`, err);
        process.exit(1);
      }
    })
  );

  try {
    pages["404"] = await fs.readFile(join(__dirname, errorPage), "utf-8");
  } catch (err) {
    console.error(`Could not read file ${errorPage}:`, err);
    process.exit(1);
  }

  return pages;
}

function createServer(pages) {
  return http.createServer((req, res) => {
    res.setHeader("Content-Type", "text/html");

    if (pages[req.url]) {
      res.writeHead(200);
      res.end(pages[req.url]);
    } else {
      res.writeHead(404);
      res.end(pages["404"]);
    }
  });
}

loadFiles().then((pages) => {
  const server = createServer(pages);
  server.listen(port, host, () => {
    console.log(`Server is running on http://${host}:${port}`);
  });
});