import { defineType, defineField } from 'sanity';

/**
 * Release notes aplikacji ("Co nowego"). Dokumenty tworzy workflow
 * sanity-release-notes.yml w repo aplikacji (scripts/release-notes-to-sanity.mjs):
 * `createOrReplace` z `_id` = `release-<tag>` (kropki → myslniki, np. `release-v0-5-2`) przy kazdym
 * `release: published/edited`. Kropka w `_id` robi z dokumentu prywatna sciezke - niewidoczna dla
 * anonimowego klienta landingu.
 *
 * Zrodlem prawdy jest GitHub Release - kazda edycja notes na GitHubie nadpisuje
 * caly dokument, wiec reczne zmiany w Studio sa tymczasowe. Pola wyliczane
 * z tagu sa tylko do odczytu. Brak obiektu `seo` jest swiadomy: createOrReplace
 * kasowalby go przy kazdej synchronizacji.
 */
export const release = defineType({
  name: 'release',
  title: 'Release (Co nowego)',
  type: 'document',
  fields: [
    defineField({
      name: 'version',
      title: 'Wersja',
      type: 'string',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tag',
      title: 'Tag GitHub',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'title',
      title: 'Tytuł',
      type: 'string',
      description: 'Nazwa release’u z GitHuba - nadpisywana przy każdej edycji release’u.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Data publikacji',
      type: 'datetime',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Treść (Markdown)',
      type: 'text',
      rows: 16,
      description:
        'Publiczna sekcja opisu release’u (między <!-- public --> a <!-- /public -->). ' +
        'Poprawiaj ją na GitHubie - zmiany w Studio zostaną nadpisane.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'githubUrl',
      title: 'Release na GitHubie',
      type: 'url',
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: 'Data publikacji (najnowsze)',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', version: 'version', publishedAt: 'publishedAt' },
    prepare: ({ title, version, publishedAt }) => ({
      title: title || version,
      subtitle: [version && `v${version}`, publishedAt?.slice(0, 10)].filter(Boolean).join(' · '),
    }),
  },
});
