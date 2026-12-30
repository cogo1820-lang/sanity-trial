import {useEffect} from 'react';
import {formatImage} from './data.js';

function setMeta(attribute, key, value) {
  const matches = [...document.head.querySelectorAll(`meta[${attribute}="${key}"]`)];
  if (!value) {
    matches.forEach(tag => tag.remove());
    return;
  }
  const tag = matches[0] || document.createElement('meta');
  tag.setAttribute(attribute, key);
  tag.setAttribute('content', value);
  if (!tag.isConnected) document.head.appendChild(tag);
  matches.slice(1).forEach(extra => extra.remove());
}

export function usePageSeo(record, type = 'website') {
  useEffect(() => {
    const seo = record?.seo;
    const title = seo?.title?.trim() ||
      (record?.title ? `${record.title} | Desktop Zombie` : 'Desktop Zombie | The Anomaly Archive');
    const description = seo?.description?.trim() ||
      record?.description || record?.excerpt || record?.intro ||
      'Explore sculpture, illustration and crafted objects in the Desktop Zombie archive.';
    const image = formatImage(seo?.imageUrl || record?.imageUrl, 1200);
    const alt = seo?.imageUrl ? seo?.alt : record?.alt;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', image ? new URL(image, window.location.origin).href : '');
    setMeta('property', 'og:image:alt', image ? alt : '');
  }, [record, type]);
}