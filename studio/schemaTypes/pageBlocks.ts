import {defineType, defineField, defineArrayMember} from 'sanity'

export const pageImage = defineType({
  name: 'pageImage', title: 'Page image', type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'alt', title: 'Alt text', type: 'string',
      validation: Rule => Rule.required()}),
    defineField({name: 'caption', type: 'string'}),
  ],
})

export const textBlock = defineType({
  name: 'textBlock', title: 'Text section', type: 'object',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'body', type: 'text', rows: 6,
      validation: Rule => Rule.required()}),
  ],
})

export const imageBlock = defineType({
  name: 'imageBlock', title: 'Image section', type: 'object',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'image', type: 'pageImage',
      validation: Rule => Rule.required()}),
  ],
})

export const splitBlock = defineType({
  name: 'splitBlock', title: 'Image and text', type: 'object',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'body', type: 'text', rows: 6}),
    defineField({name: 'image', type: 'pageImage',
      validation: Rule => Rule.required()}),
    defineField({name: 'imagePosition', title: 'Image position', type: 'string',
      options: {list: [{title: 'Left', value: 'left'}, {title: 'Right', value: 'right'}], layout: 'radio'},
      initialValue: 'left'}),
  ],
})

export const galleryBlock = defineType({
  name: 'galleryBlock', title: 'Artwork gallery', type: 'object',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'artworks', title: 'Choose artworks', type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'artwork'}]})],
      validation: Rule => Rule.required().min(1)}),
  ],
})