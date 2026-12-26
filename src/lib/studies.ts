import { getCollection } from 'astro:content';
export type Locale = 'es' | 'en';

export async function getStudies(locale: Locale) {
  const all = await getCollection('studies');
  const byLocale = (value: Locale) => all.filter(item => item.data.locale === value).sort((a, b) => a.data.order - b.data.order);
  const es = byLocale('es'), en = byLocale('en');
  for (const [value, items] of [['es', es], ['en', en]] as const) {
    if (items.length !== 6 || new Set(items.map(item => item.data.projectSlug)).size !== 6 ||
        items.some((item, i) => item.data.order !== i + 1)) {
      throw new Error(`Frame Orchard requires six distinct, ordered ${value} studies.`);
    }
  }
  if (es.some((entry, i) => entry.data.projectSlug !== en[i].data.projectSlug)) {
    throw new Error('Frame Orchard study routes must match between languages.');
  }
  return locale === 'en' ? en : es;
}

export function rootFor(locale: Locale) { return `${import.meta.env.BASE_URL.replace(/\/$/, '')}${locale === 'en' ? '/en' : ''}`; }
