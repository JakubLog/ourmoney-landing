import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { blogPost } from './src/sanity/schemas/blogPost';
import { faqItem } from './src/sanity/schemas/faqItem';
import { testimonial } from './src/sanity/schemas/testimonial';
import { author } from './src/sanity/schemas/author';
import { category } from './src/sanity/schemas/category';
import { release } from './src/sanity/schemas/release';

export default defineConfig({
  name: 'ourmoney-landing',
  title: 'OurMoney Landing',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  plugins: [structureTool(), visionTool()],
  schema: {
    types: [blogPost, author, category, faqItem, testimonial, release],
  },
});
