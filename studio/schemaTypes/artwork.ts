import {defineField, defineType} from 'sanity'

export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  fields: [
    defineField({name: 'seo', title: 'SEO & Social Sharing', type: 'seo'}),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'mainImage',
      title: 'Main image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'Describe the piece for screen readers and search.',
        }),
      ],
    }),
    defineField({
  name: 'additionalImages',
  title: 'Additional images',
  type: 'array',
  of: [{
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Alt text',
        type: 'string',
      }),
    ],
  }],
}),
    defineField({
      name: 'collection',
      title: 'Collection',
      type: 'reference',
      to: [{type: 'collection'}],
    }),
    defineField({
      name: 'medium',
      title: 'Medium',
      type: 'string',
      description: 'e.g. ink and watercolor on paper, carved walnut',
    }),
    defineField({
      name: 'dimensions',
      title: 'Dimensions',
      type: 'string',
      description: 'e.g. 11 × 14 in',
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      validation: (rule) => rule.integer().min(2000).max(2100),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
    }),
    defineField({
  name: 'technique',
  title: 'Technique',
  type: 'string',
  description: 'How the piece was made, e.g. woodturning, carving or wet molding.',
}),
defineField({
  name: 'processNotes',
  title: 'Process & artistic intent',
  type: 'text',
  rows: 6,
  description: 'Tell visitors what inspired the piece and how you shaped or finished it.',
}),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'Sculpted Original', value: 'sculpted-original'},
          {title: 'Woodwork Original', value: 'woodwork-original'},
          {title: 'Original available', value: 'original-available'},
          {title: 'Print available', value: 'print-available'},
          {title: 'Original + print', value: 'both'},
          {title: 'Sold', value: 'sold'},
          {title: 'Not for sale', value: 'nfs'},
        ],
        layout: 'radio',
      },
      initialValue: 'print-available',
    }),
    defineField({
      name: 'originalPrice',
      title: 'Original price (USD)',
      type: 'number',
      hidden: ({document}) =>
        !['original-available', 'both'].includes(document?.status as string),
    }),
    defineField({
      name: 'printPrice',
      title: 'Print starting price (USD)',
      type: 'number',
      hidden: ({document}) =>
        !['print-available', 'both'].includes(document?.status as string),
    }),
    defineField({
      name: 'featured',
      title: 'Featured on homepage',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'sortOrder',
      title: 'Sort order (lower = first)',
      type: 'number',
      initialValue: 100,
    }),
  ],
  preview: {
    select: {title: 'title', media: 'mainImage', status: 'status'},
    prepare({title, media, status}) {
      return {title, media, subtitle: status}
    },
  },
})
