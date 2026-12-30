import {defineType, defineField, defineArrayMember} from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Journal post',
  type: 'document',
  fields: [
    defineField({name: 'seo', title: 'SEO & Social Sharing', type: 'seo'}),
    defineField({
      name: 'title', type: 'string',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'slug', type: 'slug',
      options: {source: 'title'},
      validation: rule => rule.required(),
    }),
    defineField({name: 'excerpt', type: 'text', rows: 3}),
    defineField({
      name: 'publishedAt', title: 'Article date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'coverImage', title: 'Featured image',
      type: 'image', options: {hotspot: true},
      fields: [defineField({name: 'alt', type: 'string'})],
    }),
    defineField({
      name: 'body', title: 'Article body', type: 'array',
      of: [
        defineArrayMember({type: 'block'}),
        defineArrayMember({
          type: 'image', options: {hotspot: true},
          fields: [defineField({name: 'alt', type: 'string'})],
        }),
      ],
    }),
  ],
})