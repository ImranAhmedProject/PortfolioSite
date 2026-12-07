import { Icon } from '@/components/shared/Icon';
import { DEVELOPER_RESOURCES_URL } from '@/config/site';
import type { Messages } from '@/i18n';

/**
 * Home page: a quiet call-to-action to the separate Developer Resources site.
 * It is a secondary action — "Projects" and "Contact" stay the primary ones — so it is an outlined button inside a slim panel
 * between the blog and the contact form. Server-rendered; the link opens the other site in a new tab.
 */
export function DeveloperResourcesCta({ messages: m }: { messages: Messages }) {
  const c = m.devCta;
  return (
    <section className="section devcta" aria-labelledby="devcta-title">
      <div className="container">
        <div className="devcta__panel" data-reveal>
          <div className="devcta__icon" aria-hidden="true">
            <Icon name="code" size="1.5em" />
          </div>
          <div className="devcta__copy">
            <p className="section__eyebrow">{c.eyebrow}</p>
            <h2 id="devcta-title" className="devcta__title">{c.title}</h2>
            <p className="devcta__text">{c.text}</p>
          </div>
          <a className="btn btn--ghost devcta__btn" href={DEVELOPER_RESOURCES_URL} target="_blank" rel="noopener noreferrer">
            {c.button}
            <Icon name="external" />
            <span className="sr-only">{m.a11y.external}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
