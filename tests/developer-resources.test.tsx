/**
 * The "Developer Resources" link: one external address, shown in the header (desktop bar and mobile menu), on the home page and in the footer,
 * in both languages. The header is a client component that needs Next's router, so its markup is checked in a real browser (see
 * CHANGELOG-DEVELOPER-RESOURCES.md); here a source-level guard makes sure both header links stay wired to the same address.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { DeveloperResourcesCta } from '@/components/sections/DeveloperResourcesCta';
import { DEVELOPER_RESOURCES_URL } from '@/config/site';
import { DEFAULT_SETTINGS } from '@/data/site-data';
import { getMessages } from '@/i18n';
import type { Locale } from '@/types';

const anchors = (html: string) => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ attrs: m[1], text: m[2].replace(/<[^>]*>/g, '').trim() }));
const attr = (attrs: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1];
const toDeveloper = (html: string) => anchors(html).filter((a) => attr(a.attrs, 'href') === DEVELOPER_RESOURCES_URL);
const footer = (locale: Locale) => renderToStaticMarkup(<SiteFooter locale={locale} messages={getMessages(locale)} settings={DEFAULT_SETTINGS} />);
const cta = (locale: Locale) => renderToStaticMarkup(<DeveloperResourcesCta messages={getMessages(locale)} />);

describe('Developer Resources link', () => {
  test('points at the developer subdomain over https, with no path and no trailing slash', () => {
    const url = new URL(DEVELOPER_RESOURCES_URL);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.hostname, 'developer.imrantech.cyou');
    assert.equal(url.pathname, '/');
    assert.equal(DEVELOPER_RESOURCES_URL, 'https://developer.imrantech.cyou');
  });

  test('the label exists in both languages and is really translated', () => {
    assert.equal(getMessages('en').nav.developerResources, 'Developer Resources');
    assert.match(getMessages('bn').nav.developerResources, /[ঀ-৿]/);
    for (const locale of ['bn', 'en'] as Locale[]) {
      const c = getMessages(locale).devCta;
      for (const text of [c.eyebrow, c.title, c.text, c.button]) assert.ok(text.trim().length > 0);
    }
  });

  for (const locale of ['bn', 'en'] as Locale[]) {
    const m = getMessages(locale);

    test(`${locale}: footer has exactly one link, in the Resources column, that opens the other site safely in a new tab`, () => {
      const html = footer(locale);
      const links = toDeveloper(html);
      assert.equal(links.length, 1);
      const [link] = links;
      assert.ok(link.attrs.includes('target="_blank"'));
      assert.ok(/rel="[^"]*noopener[^"]*"/.test(link.attrs));
      assert.ok(link.text.includes(m.nav.developerResources) && link.text.includes(m.a11y.external), 'visible name plus the new-tab notice for screen readers');
      const resources = html.slice(html.indexOf('id="footer-resources"'));
      assert.ok(resources.indexOf(DEVELOPER_RESOURCES_URL) > -1 && resources.indexOf(DEVELOPER_RESOURCES_URL) < resources.indexOf('</ul>'), 'inside the Resources list');
    });

    test(`${locale}: home call-to-action has one labelled heading and one safe external button`, () => {
      const html = cta(locale);
      const links = toDeveloper(html);
      assert.equal(links.length, 1);
      assert.ok(links[0].attrs.includes('target="_blank"') && /rel="[^"]*noopener[^"]*"/.test(links[0].attrs));
      assert.ok(links[0].text.includes(m.devCta.button) && links[0].text.includes(m.a11y.external));
      assert.equal((html.match(/<h2\b/g) ?? []).length, 1);
      assert.ok(html.includes('aria-labelledby="devcta-title"') && html.includes('id="devcta-title"'));
      for (const text of [m.devCta.eyebrow, m.devCta.title, m.devCta.text]) assert.ok(html.includes(text));
    });
  }

  test('both header links (desktop bar and mobile menu) use the shared address and open in a new tab', () => {
    const source = readFileSync(new URL('../src/components/layout/SiteHeader.tsx', import.meta.url), 'utf8');
    const uses = source.match(/href=\{DEVELOPER_RESOURCES_URL\}[^>]*>/g) ?? [];
    assert.equal(uses.length, 2, 'desktop bar + mobile menu');
    for (const tag of uses) assert.ok(tag.includes('target="_blank"') && tag.includes('rel="noopener noreferrer"'), tag);
    assert.ok(!/imrantech\.cyou/.test(source), 'the address is written once, in src/config/site.ts');
  });
});
