import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import worker from "../worker/index.js";

test("serves existing static assets without a fallback", async () => {
  const calls = [];
  const response = await worker.fetch(new Request("https://example.test/assets/app.js"), {
    ASSETS: {
      fetch: async (request) => {
        calls.push(new URL(request.url).pathname);
        return new Response("asset", { status: 200 });
      },
    },
  });

  assert.equal(response.status, 200);
  assert.deepEqual(calls, ["/assets/app.js"]);
});

test("falls back to index.html for an unknown app route", async () => {
  const calls = [];
  const response = await worker.fetch(
    new Request("https://example.test/flow/step-two?source=share", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async (request) => {
          const url = new URL(request.url);
          calls.push(url.pathname + url.search);
          return new Response(url.pathname === "/index.html" ? "app" : "missing", {
            status: url.pathname === "/index.html" ? 200 : 404,
          });
        },
      },
    },
  );

  assert.equal(response.status, 200);
  assert.deepEqual(calls, ["/flow/step-two?source=share", "/index.html"]);
});

test("does not turn missing API or write requests into the app shell", async () => {
  for (const request of [
    new Request("https://example.test/api/missing", { headers: { accept: "application/json" } }),
    new Request("https://example.test/flow", { method: "POST", headers: { accept: "text/html" } }),
  ]) {
    let calls = 0;
    const response = await worker.fetch(request, {
      ASSETS: {
        fetch: async () => {
          calls += 1;
          return new Response("missing", { status: 404 });
        },
      },
    });

    assert.equal(response.status, 404);
    assert.equal(calls, 1);
  }
});

test("emits the files required by Sites packaging", async () => {
  await access(new URL("../dist/client/index.html", import.meta.url));
  await access(new URL("../dist/server/index.js", import.meta.url));
  await access(new URL("../dist/.openai/hosting.json", import.meta.url));
});

test('artwork routes return metadata and honest HTTP status', async (t) => {
  const shell = '<html><head><title>Archive</title><meta name="description" content="Default"><meta name="robots" content="noindex,nofollow"></head><body></body></html>';
  const env = {ASSETS: {fetch: async request =>
    new URL(request.url).pathname === '/index.html'
      ? new Response(shell) : new Response('missing', {status: 404})
  }};
  t.mock.method(globalThis, 'fetch', async url => {
    const slug = JSON.parse(new URL(url).searchParams.get('$slug'));
    if (slug === 'unavailable') return new Response('', {status: 503});
    return Response.json({result: slug === 'walnut'
      ? {title: 'Walnut & Oak', description: 'A test bowl'} : null});
  });
  const request = slug => new Request(`https://example.test/artwork/${slug}`,
    {headers: {accept: 'text/html'}});
  const found = await worker.fetch(request('walnut'), env);
  const html = await found.text();
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(match, 'Artwork JSON-LD is present');
const data = JSON.parse(match[1]);
assert.equal(data['@type'], 'VisualArtwork');
assert.equal(data.name, 'Walnut & Oak');
assert.equal(data.creator.name, 'Cory Godnai');
  assert.equal(found.status, 200);
  assert.ok(html.includes('<title>Walnut &amp; Oak | Desktop Zombie</title>'));
  assert.ok(html.includes('noindex,nofollow'));
  assert.equal((html.match(/name="description"/g) || []).length, 1);
  assert.equal((await worker.fetch(request('missing'), env)).status, 404);
  assert.equal((await worker.fetch(request('unavailable'), env)).status, 503);
});