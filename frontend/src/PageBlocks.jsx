import React from 'react';
import {formatImage} from './data.js';

function PageImage({image}) {
  const url = formatImage(image?.imageUrl, 1400);
  if (!url) return null;
  return <figure className="page-figure">
    <img src={url} alt={image.alt || ''} loading="lazy" />
    {image.caption && <figcaption>{image.caption}</figcaption>}
  </figure>;
}

function Block({block}) {
  const heading = block.heading && <h2>{block.heading}</h2>;
  const body = block.body && <p className="block-body">{block.body}</p>;

  switch (block._type) {
    case 'textBlock':
      return <section className="page-block below">{heading}{body}</section>;

    case 'imageBlock':
      if (!formatImage(block.image?.imageUrl)) return null;
      return <section className="page-block below">
        {heading}<PageImage image={block.image} />
      </section>;

    case 'splitBlock': {
      const hasImage = Boolean(formatImage(block.image?.imageUrl));
      return <section className={'page-block below ' + (hasImage ? 'split-block ' + (block.imagePosition === 'right' ? 'image-right' : 'image-left') : '')}>
        <div className="split-copy">{heading}{body}</div>
        {hasImage && <PageImage image={block.image} />}
      </section>;
    }

    case 'galleryBlock': {
      const artworks = (block.artworks || []).filter(art => art && formatImage(art.imageUrl));
      if (!artworks.length) return null;
      return <section className="page-block below">
        {heading}
        <div className="works-grid module-gallery">
          {artworks.map((art, index) => <article key={art._id + '-' + index}>
            <PageImage image={art} />
            <h3>{art.title}</h3>
            {art.medium && <p>{art.medium}</p>}
          </article>)}
        </div>
      </section>;
    }

    default:
      return null;
  }
}

export default function PageBlocks({blocks}) {
  return <>{(Array.isArray(blocks) ? blocks : []).filter(Boolean)
    .map(block => <Block key={block._key} block={block} />)}</>;
}