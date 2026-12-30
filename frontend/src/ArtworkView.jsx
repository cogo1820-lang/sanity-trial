import React, {useEffect, useState} from 'react';
import {ArtworkViews, ArtworkImage} from './App.jsx';
import {getPublishedArtwork, statusLabels} from './data.js';
import {usePageSeo} from './usePageSeo.js';

export default function ArtworkView({slug}) {
  const [work, setWork] = useState(null);
  const [state, setState] = useState('loading');
usePageSeo(state === 'ready' ? work : null);
  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    getPublishedArtwork(slug, controller.signal)
      .then(result => {
        setWork(result);
        setState(result ? 'ready' : 'missing');
      })
      .catch(error => {
        if (error.name !== 'AbortError') setState('error');
      });
    return () => controller.abort();
  }, [slug]);

  return (
    <main id="main-content" tabIndex={-1} className="wrap artwork-page">
      <a className="outline" href="/?gallery=published#work">← Back to artwork</a>
      {state === 'loading' && <p role="status">Loading artwork…</p>}
      {state === 'missing' && <h1>Artwork not found.</h1>}
      {state === 'error' && <p role="alert">Unable to load artwork. Try refreshing.</p>}
      {state === 'ready' && work && (
        <article className="detail-inner">
          <ArtworkViews key={work._id} item={work} />
          <div className="detail-copy">
            <span className="eyebrow small">ARCHIVE RECORD</span>
            <h1>{work.title}</h1>
            {work.description && <p>{work.description}</p>}
            <dl>
            <dt>Artist</dt><dd>Cory Godnai</dd>
              {work.collection && <><dt>Collection</dt><dd>{work.collection}</dd></>}
              {work.medium && <><dt>Medium</dt><dd>{work.medium}</dd></>}
              {work.technique && <><dt>Technique</dt><dd>{work.technique}</dd></>}
              {work.dimensions && <><dt>Dimensions</dt><dd>{work.dimensions}</dd></>}
              {work.year && <><dt>Year</dt><dd>{work.year}</dd></>}
              {statusLabels[work.status] && <><dt>Status</dt><dd>{statusLabels[work.status]}</dd></>}
            </dl>
            {work.processNotes && (
  <section className="artwork-story">
    <h2>Behind the piece</h2>
    <p style={{whiteSpace: 'pre-wrap'}}>{work.processNotes}</p>
  </section>
)}
          </div>
        </article>
      )}
      {state === 'ready' && work?.related?.length > 0 && (
  <section className="related-artworks" aria-labelledby="related-heading">
    <div className="section-heading">
      <h2 id="related-heading">More from this collection <span>//</span></h2>
      <div className="heading-rule"></div>
    </div>
    <div className="works-grid">
      {work.related.map(item => (
        <article className="work" key={item._id}>
          <a className="work-button" href={`/artwork/${encodeURIComponent(item.slug)}`}>
            <div className="work-image"><ArtworkImage item={item} width={600} /></div>
            <div className="work-caption">
              <h3>{item.title}</h3>
              {item.medium && <p>{item.medium}</p>}
            </div>
          </a>
        </article>
      ))}
    </div>
  </section>
)}
    </main>
  );
}