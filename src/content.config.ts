import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  // Load Markdown files inside the src/content/blog directory
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(), // Automatically parses ISO date strings
    description: z.string().optional(),
    image: z.string().optional(),
    externalUrl: z.string().optional(), // For external Note.com articles
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };

