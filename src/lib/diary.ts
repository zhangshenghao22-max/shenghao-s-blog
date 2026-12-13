import { getCollection, type CollectionEntry } from 'astro:content';

export type Diary = CollectionEntry<'diary'> | CollectionEntry<'tech'>;

export function getDiarySlug(entry: Diary) {
  return entry.id.replace(/\.(md|mdx)$/i, '').replace(/\/index$/i, '');
}

export function getDiaryUrl(entry: Diary) {
  return `/${entry.collection}/${getDiarySlug(entry)}/`;
}

export async function getPublishedDiaries(section: 'diary' | 'tech' = 'diary') {
  const entries = await getCollection(section, ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  }).format(date);
}
