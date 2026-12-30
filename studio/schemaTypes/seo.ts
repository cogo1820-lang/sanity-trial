import {defineType, defineField} from 'sanity'

export const seo = defineType({
  name: 'seo',
  title: 'SEO & Social Sharing',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({
      name: 'title',
      title: 'SEO title',
      type: 'string',
      description: 'Leave empty to use the content title.',
      validation: rule => rule.max(60).warning('Aim for 60 characters or fewer.'),
    }),
    defineField({
      name: 'description',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      description: 'A concise and accurate summary of the content.',
      validation: rule => rule.max(160).warning('Aim for 160 characters or fewer.'),
    }),
    defineField({
      name: 'shareImage',
      title: 'Social sharing image',
      type: 'image',
      options: {hotspot: true},
      description: 'Ideally 1200 × 630 px.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
  ],
})