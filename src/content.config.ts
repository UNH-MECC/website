import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const memberSchema = z.object({
  name: z.string(),
  photo: z.string().optional(),
  title: z.string(),
  description: z.string().optional(),
  bio: z.string().optional(),
  major: z.string().optional(),
  academicTitle: z.string().optional(),
  graduationYear: z.union([z.string(), z.number()]).transform(String).optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
});

const team = defineCollection({
  loader: glob({ base: './details', pattern: 'MEMBERS.md' }),
  schema: z.object({ title: z.string(), members: z.array(memberSchema) }),
});

const articleImageSchema = z.union([
  z.string(),
  z.object({
    src: z.string().optional(),
    alt: z.string().optional(),
    caption: z.string().optional(),
    mesh: z.enum(['ocean', 'sunset', 'orchid', 'lagoon']).optional(),
  }),
]);

const archive = defineCollection({
  loader: glob({ base: './details/archive', pattern: '**/*.md' }),
  schema: z.object({
    year: z.string(),
    projectTitle: z.string(),
    projectDescription: z.string(),
    author: z.string().default('UNH MECC Team'),
    coverImage: z.string().optional(),
    images: z.array(articleImageSchema).default([]),
    members: z.array(memberSchema).default([]),
  }),
});

const updates = defineCollection({
  loader: glob({ base: './details/updates', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: z.string().default('UNH MECC Team'),
    images: z.array(articleImageSchema).default([]),
    mesh: z.enum(['ocean', 'sunset', 'orchid', 'lagoon']).optional(),
  }),
});

export const collections = { team, archive, updates };


