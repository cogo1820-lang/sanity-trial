import React, {useEffect, useState} from 'react';
import {PortableText} from '@portabletext/react';
import {getPublishedPosts, getPublishedPost, formatImage} from './data.js';
import {usePageSeo} from './usePageSeo.js';

function Photo({item, small = false}) {
  const url = formatImage(item.imageUrl);
  if (!url) return null;
  return <img src={url} alt={item.alt || ''}
    loading="lazy" style={{maxWidth: '100%',
      maxHeight: small ? '240px' : '70vh',
      objectFit: 'contain', display: 'block'}} />;
}

const components = {
  types: {image: ({value}) => <Photo item={value} />},
  block: {h1: ({children}) => <h2>{children}</h2>}
};

export default function JournalView({slug}) {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading');
usePageSeo(slug && state === 'ready' ? data : null, slug ? 'article' : 'website');
  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    const request = slug
      ? getPublishedPost(slug, controller.signal)
      : getPublishedPosts(controller.signal);
    request.then(result => {
      setData(result);
      setState(result ? 'ready' : 'missing');
    }).catch(error => {
      if (error.name !== 'AbortError') setState('error');
    });
    return () => controller.abort();
  }, [slug]);

  return <main className="wrap below journal-page" id="main-content" tabIndex={-1}>
    <a className="outline" href={slug ? '/journal' : '/'}>
      {slug ? 'Back to Journal' : 'Back to Desktop Zombie'}
    </a>
    {state === 'loading' && <p>Loading journal…</p>}
    {state === 'missing' && <h1>Article not found</h1>}
    {state === 'error' && <p>Unable to load journal.</p>}
    {state === 'ready' && (slug ? (
      <article className="journal-article">
        <h1>{data.title}</h1>
        <p>{data.excerpt}</p>
        <Photo item={data} />
        <div className="journal-body">
  <PortableText value={data.body || []} components={components} />
</div>
      </article>
    ) : (
      <>
        <h1>Field Notes</h1>
        {data.length === 0 && <p>No articles published yet.</p>}
        {data.map(post => <article key={post._id} className="journal-card">
          <Photo item={post} small />
          <h2><a href={'/journal/'+post.slug}>{post.title}</a></h2>
          <p>{post.excerpt}</p>
        </article>)}
      </>
    ))}
  </main>;
}