import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  // Load Markdown and MDX files inside the src/content/blog directory
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    pubDate: z.coerce.date(), // Automatically parses ISO date strings
    description: z.string().optional(),
    image: image().or(z.string()).optional(),
    externalUrl: z.string().optional(), // For external Note.com articles
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };

