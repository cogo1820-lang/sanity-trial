import {defineType, defineField, defineArrayMember} from 'sanity'

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({name: 'seo', title: 'SEO & Social Sharing', type: 'seo'}),
    defineField({
      name: 'title', title: 'Page title', type: 'string',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'slug', title: 'URL slug', type: 'slug',
      options: {source: 'title'},
      validation: rule => rule.required(),
    }),
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 3}),
    defineField({
      name: 'sections', title: 'Content sections', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'heading', type: 'string'}),
          defineField({name: 'body', type: 'text', rows: 5}),
        ],
      })],
    }),
      defineField({
      name: 'contentBlocks',
      title: 'Modular page content',
      type: 'array',
      of: [
        defineArrayMember({type: 'textBlock'}),
        defineArrayMember({type: 'imageBlock'}),
        defineArrayMember({type: 'splitBlock'}),
        defineArrayMember({type: 'galleryBlock'}),
      ],
    }),
  
  ],
  
})