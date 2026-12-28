import React, {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowRight, X, ArrowUpRight, ArrowsClockwise} from '@phosphor-icons/react';
import {demoArtworks,getPublishedGallery,formatImage,statusLabels} from './data.js';
import {getArtworkViews} from './artwork-views.js';

const headings = ['Work','About','Journal','Contact'];

function ArtworkImage({item,detail = false,width = 1000,decorative = false}) {
  const url=formatImage(item.imageUrl,width);
  if (!url) return <div className="image-unavailable" role="img" aria-label="Artwork image not yet provided">Image not provided</div>;
  return <img src={url} alt={decorative ? '' : item.alt || ''} loading={detail ? 'eager' : 'lazy'} decoding="async" />;
}

function ArtworkViews({item}) {
  const views=getArtworkViews(item);
  const [active,setActive]=useState(0);
  if(views.length<2) return <div className="detail-image"><ArtworkImage item={views[0] || item} detail/></div>;
  const current=views[active] || views[0];
  return <div className="detail-gallery">
    <div className="detail-image"><ArtworkImage item={current} detail/></div>
    <div className="view-caption" aria-live="polite">View {active+1} of {views.length}{current.alt ? ' · '+current.alt : ''}</div>
    <div className="detail-thumbnails" role="group" aria-label="Choose an artwork photograph">
      {views.map((view,index)=><button key={view._key || view.imageUrl} type="button" className="detail-thumbnail" aria-label={`View ${index+1} of ${views.length}: ${view.alt || (view.isMain?'Main image':'Additional image')}`} aria-pressed={active===index} onClick={()=>setActive(index)}>
        <ArtworkImage item={view} width={180} decorative />
      </button>)}
    </div>
  </div>;
}

export default function App() {
  const [mode,setMode]=useState('preview');
  const [live,setLive]=useState({state:'loading',artwork:[],collections:[]});
  const [filter,setFilter]=useState('All');
  const [selected,setSelected]=useState(null);
  const [refresh,setRefresh]=useState(0);
  const dialog=useRef(null);
  const previousFocus=useRef(null);
  useEffect(()=>{
    const abort=new AbortController();
    setLive(previous=>({...previous,state:'loading'}));
    getPublishedGallery(abort.signal).then(data=>setLive({state:'ready',...data})).catch(error=>{
      if(error.name!=='AbortError') setLive({state:'error',artwork:[],collections:[]});
    });
    return ()=>abort.abort();
  },[refresh]);

  const artworks=mode==='preview'?demoArtworks:live.artwork;
  const collections=useMemo(()=>['All',...new Set([...(mode==='published'?live.collections.map(c=>c.title):[]),...artworks.map(a=>a.collection).filter(Boolean)])],[artworks,live.collections,mode]);
  const filtered=filter==='All'?artworks:artworks.filter(a=>a.collection===filter);

  useEffect(()=>{
    if(selected && dialog.current && !dialog.current.open) {
      previousFocus.current=document.activeElement;
      dialog.current.showModal();
      document.body.classList.add('modal-open');
    }
  },[selected]);
  function closeDetails() {
    if(dialog.current?.open) dialog.current.close();
    document.body.classList.remove('modal-open');
    setSelected(null);
    previousFocus.current?.focus();
  }
  function chooseMode(next) {
    setMode(next);
    setFilter('All');
    if(next==='published') setRefresh(n=>n+1);
  }
  const money=amount=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(amount);
  const statusText=live.state==='loading'?'Checking Sanity…':live.state==='error'?'Sanity temporarily unavailable':`Sanity connected · ${live.artwork.length} published ${live.artwork.length===1?'work':'works'}`;
  return <>
    <a className="skip" href="#work">Skip to artwork</a>
    <header className="masthead" id="top">
      <div className="header-inner">
        <a className="brand" href="#top" aria-label="Desktop Zombie home">DESKTOP ZOMBIE <span>// DTZ</span></a>
        <nav aria-label="Main navigation">
          {headings.map((name,i)=><a key={name} href={name === 'About' ? '/pages/about'
  : name === 'Journal' ? '/journal'
  : '#'+name.toLowerCase()} className={i===0?'active':''}>{name}</a>)}
        </nav>
      </div>
    </header>
    <main>
      <section className="hero" aria-labelledby="headline">
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">THE ANOMALY ARCHIVE <span aria-hidden="true"></span></div>
            <h1 id="headline">Art for the<br/>beautifully<br/>strange.</h1>
            <p className="intro">A multidisciplinary gallery of sculpture, drawing, and crafted objects by Desktop Zombie (DTZ), an independent artist in Colorado.</p>
            <a className="hero-link" href="#collections">Explore the collections <ArrowRight size={30} weight="thin" aria-hidden="true"/></a>
          </div>
        </div>
      </section>
      <section className="gallery wrap" id="work" aria-labelledby="works-heading">
        <div className="section-heading">
          <h2 id="works-heading">Selected works <span>//</span></h2>
          <div className="heading-rule"></div>
          <span className="preview-indicator">{mode==='preview'?'Design preview · sample art':'Published gallery'}</span>
        </div>
        {mode==='preview' && <p className="sr-only">The gallery imagery shown in this concept is AI-generated illustrative sample content, not actual work by Cory Godnai.</p>}
        {mode==='published' && live.state==='loading' && <div className="gallery-state" role="status">Checking published Sanity artwork…</div>}
        {mode==='published' && live.state==='error' && <div className="gallery-state" role="status"><h3>Gallery connection unavailable</h3><p>Check your Sanity dataset visibility and authorized frontend origin. Your drafts have not been requested.</p><button onClick={()=>setRefresh(v=>v+1)} className="outline"><ArrowsClockwise size={17}/> Retry</button></div>}
        {mode==='published' && live.state==='ready' && filtered.length===0 && <div className="gallery-state" role="status"><h3>{filter==='All'?'The archive awaits.':'Nothing in this collection yet.'}</h3><p>{filter==='All'?'No published artworks in Sanity yet. Add and publish your own rights-cleared gallery images when ready.':'Choose another collection or add a published work to this one.'}</p><a className="outline" href="https://dtz.sanity.studio/" target="_blank" rel="noreferrer">Open Studio <ArrowUpRight size={17}/></a></div>}
        <div className="works-grid">
          {filtered.map(item=><article key={item._id} className="work">
            <button type="button" className="work-button" onClick={()=>setSelected(item)} aria-label={'View artwork: '+item.title}>
              <div className="work-image"><ArtworkImage item={item}/></div>
              <div className="work-caption"><h3>{item.title}</h3><p>{item.medium?'Medium: '+item.medium:'Medium not provided'}</p>{mode==='published' && statusLabels[item.status] && <small>{statusLabels[item.status]}</small>}</div>
            </button>
          </article>)}
        </div>
        <div className="collection-controls" id="collections">
          <div><span className="eyebrow small">COLLECTION INDEX</span><h2>Choose a collection.</h2></div>
          <div className="filters" role="group" aria-label="Filter by collection">{collections.map(c=><button key={c} className={filter===c?'filter selected':'filter'} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c}</button>)}</div>
          <div className="source-panel">
            <div><strong>{statusText}</strong><p>{mode==='preview'?'Illustrative concept samples; not actual artwork or inventory.':'Read-only published perspective; drafts and test titles excluded.'}</p></div>
            <div className="mode-switch" role="group" aria-label="Gallery source"><button aria-pressed={mode==='preview'} onClick={()=>chooseMode('preview')}>Preview samples</button><button aria-pressed={mode==='published'} onClick={()=>chooseMode('published')}>Published Sanity</button></div>
          </div>
        </div>
      </section>
      <section className="below wrap" id="about"><span className="eyebrow small">BEHIND THE WORK</span><h2>Objects with a story.</h2><p>Desktop Zombie is the creative work of Cory Godnai, exploring sculpture, illustration, mixed media and the wonderfully unexpected.</p></section>
      <section className="below wrap" id="journal"><span className="eyebrow small">FIELD NOTES</span><h2>From the workshop.</h2><p>Journal articles can be added in a future Sanity content model. This test gallery focuses on artwork and collections.</p></section>
      <section className="below wrap" id="contact"><span className="eyebrow small">GET IN TOUCH</span><h2>Find the artist.</h2><a className="outline" href="https://desktopzombie.com/" target="_blank" rel="noreferrer">Visit the current Desktop Zombie website <ArrowUpRight size={18}/></a><p>No form or purchase action is connected to this prototype.</p></section>
    </main>
    <footer className="wrap">DESKTOP ZOMBIE <span>//</span> Anomaly Archive design prototype <a href="#top">Back to top</a></footer>
    <dialog ref={dialog} className="work-dialog" aria-labelledby="detail-title" onCancel={e=>{e.preventDefault();closeDetails();}} onClick={e=>{if(e.target===dialog.current)closeDetails();}}>
      {selected&&<div className="detail-inner">
        <button aria-label="Close artwork details" className="close" type="button" onClick={closeDetails}><X size={26}/></button>
        <ArtworkViews key={selected._id} item={selected}/>
        <div className="detail-copy"><span className="eyebrow small">{mode==='preview'?'ILLUSTRATIVE CONCEPT':'ARCHIVE RECORD'}</span><h2 id="detail-title">{selected.title}</h2><p>{selected.medium || 'Medium not provided'}</p><p>{selected.description || 'No description has been published.'}</p>
          <dl>{selected.collection&&<><dt>Collection</dt><dd>{selected.collection}</dd></>}{selected.dimensions&&<><dt>Dimensions</dt><dd>{selected.dimensions}</dd></>}{selected.year&&<><dt>Year</dt><dd>{selected.year}</dd></>}{mode==='published'&&selected.status&&<><dt>Status</dt><dd>{statusLabels[selected.status]||'Not specified'}</dd></>}{mode==='published'&&['original-available','both'].includes(selected.status)&&Number.isFinite(selected.originalPrice)&&<><dt>Original price</dt><dd>{money(selected.originalPrice)}</dd></>}{mode==='published'&&['print-available','both'].includes(selected.status)&&Number.isFinite(selected.printPrice)&&<><dt>Print from</dt><dd>{money(selected.printPrice)}</dd></>}</dl>
          {mode==='preview'&&<p className="note">Sample image and title are illustrative only.</p>}
        </div>
      </div>}
    </dialog>
  </>;
}
