import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { postSchema } from './lib/schema';
export const collections = { posts:defineCollection({ loader:glob({pattern:'**/*.mdx',base:'./src/content/posts'}),schema:postSchema }) };
