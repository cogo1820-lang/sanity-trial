const types = {artwork: 'artwork', pages: 'page', journal: 'post'};

export async function getRouteSeo(pathname) {
  const match = pathname.match(/^\/(artwork|pages|journal)\/([^/]+)\/?$/);
  if (!match) return null;

  const type = types[match[1]];
  const slug = decodeURIComponent(match[2]);
  const query = `*[_type == $type && slug.current == $slug][0]{
    title, description, excerpt, intro, medium, year,
    "imageUrl":coalesce(mainImage.asset->url, coverImage.asset->url),
    "alt":coalesce(mainImage.alt, coverImage.alt),
    seo{title, description, "imageUrl":shareImage.asset->url, "alt":shareImage.alt}
  }`;
  const params = new URLSearchParams({
    query, perspective: 'published',
    '$type': JSON.stringify(type), '$slug': JSON.stringify(slug)
  });
  const response = await fetch(
    `https://deoat4mk.api.sanity.io/v2025-02-19/data/query/production?${params}`,
    {signal: AbortSignal.timeout(5000)}
  );
  if (!response.ok) throw new Error(`Sanity HTTP ${response.status}`);
  const {result} = await response.json();
  return {type, record: result};
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;',
  '"': '&quot;', "'": '&#39;'
}[char]));

function artworkJsonLd(record) {
  if (!record?.title) return '';
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: record.title,
    creator: {
      '@type': 'Person',
      name: 'Cory Godnai'
    }
  };
  if (record.description) data.description = record.description;
  if (record.medium) data.artMedium = record.medium;
  if (Number.isInteger(record.year)) data.dateCreated = String(record.year);
  try {
    const url = new URL(record.imageUrl);
    if (url.protocol === 'https:' && url.hostname === 'cdn.sanity.io') {
      data.image = url.href;
    }
  } catch {}

  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

export function injectRouteSeo(html, {type, record}) {
  if (!record) return html;
  const seo = record.seo;
  const title = seo?.title?.trim() || `${record.title} | Desktop Zombie`;
  const description = seo?.description?.trim() ||
    record.description || record.excerpt || record.intro ||
    'Explore sculpture, illustration and crafted objects in the Desktop Zombie archive.';
  const imageUrl = seo?.imageUrl || record.imageUrl;
  let image = '';
  try {
    const url = new URL(imageUrl);
    if (url.protocol === 'https:' && url.hostname === 'cdn.sanity.io') {
      url.searchParams.set('w', '1200');
      url.searchParams.set('auto', 'format');
      image = url.href;
    }
  } catch {}
  const alt = seo?.imageUrl ? seo?.alt : record.alt;
  const meta = (property, value) => value
    ? `<meta property="${property}" content="${escapeHtml(value)}">` : '';
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    meta('og:title', title),
    meta('og:description', description),
    meta('og:type', type === 'post' ? 'article' : 'website'),
    meta('og:image', image),
    meta('og:image:alt', image ? alt : ''),
type === 'artwork' ? artworkJsonLd(record) : ''
  ].join('\n');

  return html
    .replace(/<title>[^<]*<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/i, '')
    .replace('</head>', () => `${tags}\n</head>`);
}