import React, { useEffect } from 'react';

const SITE_URL = 'https://outbackshippingcontainers.com';

export default function SEO({
  title,
  description,
  canonical,
  image,
  type = 'website',
  keywords = [],
  articleData = null,
  faqData = null,
  breadcrumbData = null,
  productData = null,
  reviewData = null,
}) {
  useEffect(() => {
    const fullCanonical = canonical ? `${SITE_URL}${canonical}` : SITE_URL;
    const fullImage = image || 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png';

    document.title = title;

    const upsertMeta = (selector, attr, name, content) => {
      if (!content) return;
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[name="keywords"]', 'name', 'keywords', keywords.join(', '));
    upsertMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');

    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', fullCanonical);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', fullImage);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'Outback Shipping Containers');

    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', fullImage);

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', fullCanonical);

    const scriptIds = [];
    const injectSchema = (id, data) => {
      if (!data) return;
      scriptIds.push(id);
      let el = document.head.querySelector(`script[data-seo-id="${id}"]`);
      if (!el) {
        el = document.createElement('script');
        el.setAttribute('type', 'application/ld+json');
        el.setAttribute('data-seo-id', id);
        document.head.appendChild(el);
      }
      el.textContent = JSON.stringify(data);
    };

    injectSchema('article', articleData);
    injectSchema('faq', faqData);
    injectSchema('breadcrumb', breadcrumbData);
    injectSchema('product', productData);
    injectSchema('review', reviewData);

    return () => {
      scriptIds.forEach(id => {
        const el = document.head.querySelector(`script[data-seo-id="${id}"]`);
        if (el) el.remove();
      });
    };
  }, [title, description, canonical, image, type, keywords, articleData, faqData, breadcrumbData, productData, reviewData]);

  return null;
}

export { SITE_URL };