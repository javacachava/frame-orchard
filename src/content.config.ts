import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const studies = defineCollection({
  loader: glob({ base: './src/content/studies', pattern: '**/*.md' }),
  schema: z.object({
    locale: z.enum(['es', 'en']),
    projectSlug: z.string().regex(/^[a-z]+(?:-[a-z]+)*$/),
    order: z.number().int().min(1).max(6),
    title: z.string().min(1),
    category: z.string().min(1),
    summary: z.string().min(1),
    focus: z.string().min(1),
    heading: z.string().min(1),
    galleryDescription: z.string().min(1),
    captions: z.tuple([z.string().min(1), z.string().min(1)]),
  }),
});

export const collections = { studies };
