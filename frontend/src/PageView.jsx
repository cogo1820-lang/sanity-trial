import React, {useEffect, useState} from 'react';
import {getPublishedPage} from './data.js';
import PageBlocks from './PageBlocks.jsx';
import {usePageSeo} from './usePageSeo.js';

export default function PageView({slug}) {
  const [page, setPage] = useState(null);
  const [state, setState] = useState('loading');
usePageSeo(state === 'ready' ? page : null);
  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    getPublishedPage(slug, controller.signal)
      .then(result => {
        setPage(result);
        setState(result ? 'ready' : 'missing');
      })
      .catch(error => {
        console.error(error);
        if (error.name !== 'AbortError') setState('error');
      });
    return () => controller.abort();
  }, [slug]);

  return (
    <main className="wrap below" id="main-content" tabIndex={-1}>
      <a className="outline" href="/">Back to Desktop Zombie</a>
      {state === 'loading' && <p>Loading page…</p>}
      {state === 'missing' && <h1>Page not found</h1>}
      {state === 'error' && <p>Unable to load page.</p>}
      {state === 'ready' && (
        <>
          <p className="eyebrow">{page.title}</p>
          <h1>{page.heading || page.title}</h1>
          <p>{page.intro}</p>
          {page.sections?.map(section => (
            <section key={section._key} className="below">
              <h2>{section.heading}</h2>
              <p style={{whiteSpace: 'pre-wrap'}}>{section.body}</p>
            </section>
          ))}
          <PageBlocks blocks={page.contentBlocks} />
        </>
      )}
    </main>
  );
}