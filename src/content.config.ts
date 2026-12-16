import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const optionalText = z.string().trim().nullish().transform(value => value || '');
const postFields = {
  title: optionalText,
  description: optionalText,
  cover: optionalText,
  coverAlt: optionalText,
  draft: z.boolean().default(false),
};

const tech = defineCollection({
  loader: glob({ base: './src/content/tech', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    ...postFields,
    album: z.string().nullish(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
  }).refine(data => data.title || data.description || data.cover, '标题、封面图、摘要至少填一项。'),
});

const memories = defineCollection({
  loader: glob({ base: './src/content/memories', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    ...postFields,
    date: z.coerce.date(),
    items: z.array(z.object({
      type: z.enum(['image', 'video']),
      src: z.string().trim().min(1),
      poster: z.string().optional(),
      alt: z.string().optional(),
      caption: z.string().optional(),
    })).default([]),
  }).refine(data => data.title || data.description || data.cover ||
    data.items.some(item => item.type === 'image'), '标题、照片、介绍至少填一项。'),
});

export const collections = { tech, memories };
