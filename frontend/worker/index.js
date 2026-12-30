import {getRouteSeo, injectRouteSeo} from './routeSeo.js';

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const acceptsHtml = request.headers.get('accept')?.includes('text/html');
    if (response.status !== 404 || !acceptsHtml || !['GET', 'HEAD'].includes(request.method)) {
      return response;
    }
    const indexUrl = new URL(request.url);
    indexUrl.pathname = '/index.html';
    indexUrl.search = '';
    const shell = await env.ASSETS.fetch(new Request(indexUrl, request));
    if (!shell.ok) return shell;

    const pathname = new URL(request.url).pathname;
    let route;
    let status = 200;
    try {
      route = await getRouteSeo(pathname);
      if (route && !route.record) status = 404;
    } catch (error) {
      console.warn('Route SEO unavailable:', error.message);
      status = 503;
    }
    if (!route && status === 200) return shell;

    const headers = new Headers(shell.headers);
    for (const key of ['content-length', 'content-encoding', 'etag', 'last-modified']) {
      headers.delete(key);
    }
    headers.set('cache-control', 'no-store');
    headers.set('content-type', 'text/html; charset=utf-8');
    const body = request.method === 'HEAD' ? null : await shell.text();
    return new Response(body && route?.record ? injectRouteSeo(body, route) : body,
      {status, headers});
  }
};