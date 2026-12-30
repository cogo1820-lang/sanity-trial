// Public read-only project metadata; never put secret tokens in VITE_ variables.
const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || 'deoat4mk';
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production';
const apiVersion = '2025-02-19';

export const demoArtworks = [
  {_id:'demo-cavity',title:'Cavity Form',medium:'Carved walnut',collection:'Sculpture',imageUrl:'/assets/cavity-form.webp',alt:'A polished abstract wooden sculpture with three flowing openings on a stone pedestal.',description:'A study in negative space and the unexpected shapes that emerge when wood is turned and carved at unusual angles.'},
  {_id:'demo-orbit',title:'Orbiting Thought',medium:'Graphite on paper',collection:'Illustration',imageUrl:'/assets/orbiting-thought.webp',alt:'Graphite drawing of an elongated face beneath a dark planet and a looping orbit.',description:'An impossible orbit, drawn around a quiet moment of contemplation.'},
  {_id:'demo-witness',title:'The Witness',medium:'Wet-molded leather',collection:'Mixed media',imageUrl:'/assets/the-witness.webp',alt:'A brown molded leather mask with black eye openings, hand stitching and a brass fastener.',description:'An imaginary artifact shaped from leather, stitches and found hardware.'},
];

const query = `{"artwork":*[_type == "artwork" && !(_id in path("drafts.**"))] | order(featured desc, sortOrder asc, title asc)[0...100]{
  _id, title, "slug":slug.current, medium, dimensions, year, description, status,
  originalPrice, printPrice, featured, "collection":collection->title,
  "imageUrl":mainImage.asset->url, "alt":mainImage.alt,
  "additionalImages":coalesce(additionalImages[defined(asset->url)][]{
    _key, "imageUrl":asset->url, alt, crop, hotspot
  }, [])
},"collections":*[_type == "collection" && !(_id in path("drafts.**"))] | order(sortOrder asc, title asc)[0...100]{
  _id,title,"slug":slug.current,description
}}`;

export async function getPublishedGallery(signal) {
  const params = new URLSearchParams({query, perspective:'published'});
  // Dev preview uses a same-origin, read-only query proxy. The production build
  // uses Sanity's public API; register the exact frontend origin in Sanity CORS.
  const base = import.meta.env.DEV
    ? '/sanity-query'
    : `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`;
  const response = await fetch(`${base}?${params}`,{signal,credentials: import.meta.env.DEV ? 'same-origin' : 'omit'});
  if(!response.ok) throw new Error(`Sanity query: HTTP ${response.status}`);
  const {result} = await response.json();
  if(!result || !Array.isArray(result.artwork) || !Array.isArray(result.collections)) throw new Error('Unexpected response');
  const isReal = doc => typeof doc.title === 'string' && !/^test[\s–—-]/i.test(doc.title);
  return {artwork:result.artwork.filter(isReal),collections:result.collections.filter(isReal)};
}

export function formatImage(url, width = 1000) {
  if (!url) return '';
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.hostname === 'cdn.sanity.io') {
      parsed.searchParams.set('w',String(width));
      parsed.searchParams.set('auto','format');
      return parsed.href;
    }
    if (parsed.origin === window.location.origin && parsed.pathname.startsWith('/assets/')) return parsed.pathname;
  } catch {}
  return '';
}

export const statusLabels = {
  'sculpted-original':'Sculpted Original',
  'woodwork-original':'Woodwork Original',
  'original-available':'Original available',
  'print-available':'Print available',
  both:'Original and print available',
  sold:'Sold',
  nfs:'Not for sale'
};
export async function getPublishedPage(slug, signal) {
  const query = `*[_type == "page" && slug.current == $slug][0]{
  seo{
  title, description,
  "imageUrl":shareImage.asset->url,
  "alt":shareImage.alt
},
  title, heading, intro,
  sections[]{_key, heading, body},
  contentBlocks[]{
    _key, _type, heading, body, imagePosition,
    "image":image{"imageUrl":asset->url, alt, caption},
    "artworks":artworks[]->{
      _id, title, medium,
      "imageUrl":mainImage.asset->url,
      "alt":mainImage.alt
    }
  }
}`;

  const params = new URLSearchParams({
    query,
    perspective: 'published',
    '$slug': JSON.stringify(slug)
  });

  const base = import.meta.env.DEV
    ? '/sanity-query'
    : `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`;

  const response = await fetch(`${base}?${params}`, {
    signal, credentials: import.meta.env.DEV ? 'same-origin' : 'omit'
  });
  if (!response.ok) throw new Error('Page query failed');
  const {result} = await response.json();
  return result;
}
async function fetchJournal(query, slug, signal) {
  const params = new URLSearchParams({
    query, perspective: 'published'
  });
  if (slug) params.set('$slug', JSON.stringify(slug));

  const base = import.meta.env.DEV
    ? '/sanity-query'
    : `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`;

  const response = await fetch(`${base}?${params}`, {
    signal,
    credentials: import.meta.env.DEV ? 'same-origin' : 'omit'
  });
  if (!response.ok) throw new Error('Journal query failed');
  return (await response.json()).result;
}

export function getPublishedPosts(signal) {
  return fetchJournal(`*[_type == "post"]
    | order(publishedAt desc){
      _id, title, "slug":slug.current, excerpt, publishedAt,
      "imageUrl":coverImage.asset->url, "alt":coverImage.alt
    }`, null, signal);
}

export function getPublishedPost(slug, signal) {
  return fetchJournal(`*[_type == "post" && slug.current == $slug][0]{
    seo{
  title, description,
  "imageUrl":shareImage.asset->url,
  "alt":shareImage.alt
},
    title, excerpt, publishedAt,
    "imageUrl":coverImage.asset->url, "alt":coverImage.alt,
    body[]{..., _type == "image" => {"imageUrl":asset->url}}
  }`, slug, signal);
}
export function getPublishedSiteSettings(signal) {
  return fetchJournal(`
    *[_type == "siteSettings" && _id == "siteSettings"][0]{
      brandName, brandTag,
      navigation[]{_key, label, target},
      footerText
    }
  `, null, signal);
}
export function getPublishedArtwork(slug, signal) {
  return fetchJournal(`*[_type == "artwork" && slug.current == $slug][0]{
    seo{
  title, description,
  "imageUrl":shareImage.asset->url,
  "alt":shareImage.alt
},
    _id, title, "slug":slug.current,
medium, dimensions, year, description, technique, processNotes, status,
    originalPrice, printPrice,
    "collection":collection->title,
    "imageUrl":mainImage.asset->url,
    "alt":mainImage.alt,
    
    "related": *[
  _type == "artwork" &&
  _id != ^._id &&
  defined(collection._ref) &&
  collection._ref == ^.collection._ref &&
  defined(slug.current) &&
  !(title match "test*")
] | order(featured desc, sortOrder asc, title asc)[0...3]{
  _id, title, "slug": slug.current, medium,
  "imageUrl": mainImage.asset->url,
  "alt": mainImage.alt
},
    "additionalImages":coalesce(additionalImages[defined(asset->url)][]{
      _key, "imageUrl":asset->url, alt, crop, hotspot
    }, [])
  }`, slug, signal);
}