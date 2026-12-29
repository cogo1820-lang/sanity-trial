import React, {useEffect, useState} from 'react';
import {getPublishedSiteSettings} from './data.js';

const routes = {
  work: {href: '/#work', active: '/'},
  about: {href: '/pages/about', active: '/pages/about'},
  journal: {href: '/journal', active: '/journal'},
  contact: {href: '/#contact'}
};

const defaultNav = [
  {label: 'Work', target: 'work'},
  {label: 'About', target: 'about'},
  {label: 'Journal', target: 'journal'},
  {label: 'Contact', target: 'contact'}
];

export default function SiteLayout({children}) {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getPublishedSiteSettings(controller.signal)
      .then(setSettings)
      .catch(error => {
        if (error.name !== 'AbortError') console.warn('Using default site settings');
      });
    return () => controller.abort();
  }, []);

  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const nav = settings?.navigation;
  const validNav = Array.isArray(nav) && nav.length === 4 &&
    nav.every(link => link && Object.hasOwn(routes, link.target) &&
      typeof link.label === 'string' && link.label.trim()) &&
    new Set(nav.map(link => link.target)).size === 4;
  const links = validNav ? nav : defaultNav;
  const brandName = settings?.brandName || 'DESKTOP ZOMBIE';
  const brandTag = settings?.brandTag ?? '// DTZ';
  const footerText = settings?.footerText ?? 'Anomaly Archive design prototype';

  return <>
    <a className="skip" href="#main-content">Skip to content</a>
    <header className="masthead" id="top">
      <div className="header-inner">
        <a className="brand" href="/" aria-label={brandName + ' home'}>
          {brandName} {brandTag && <span>{brandTag}</span>}
        </a>
        <nav aria-label="Main navigation">
          {links.map(link => {
            const route = routes[link.target];
            const exact = route.active === path;
            const section = link.target === 'journal' && path.startsWith('/journal/');
            return <a key={link.target} href={route.href}
              className={exact || section ? 'active' : ''}
              aria-current={exact ? 'page' : section ? 'location' : undefined}>
              {link.label}
            </a>;
          })}
        </nav>
      </div>
    </header>

    {children}

    <footer className="wrap">
      <div>{brandName} <span>//</span> {footerText}</div>
      <a href="#top">Back to top</a>
    </footer>
  </>;
}