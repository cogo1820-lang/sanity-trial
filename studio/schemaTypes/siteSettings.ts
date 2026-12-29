import {defineType, defineField, defineArrayMember} from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'brandName',
      title: 'Brand name',
      type: 'string',
      initialValue: 'DESKTOP ZOMBIE',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'brandTag',
      title: 'Brand tag',
      type: 'string',
      initialValue: '// DTZ',
    }),
    defineField({
      name: 'navigation',
      title: 'Main navigation',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'label', type: 'string',
            validation: Rule => Rule.required()}),
          defineField({name: 'target', type: 'string',
            options: {list: [
              {title: 'Work', value: 'work'},
              {title: 'About', value: 'about'},
              {title: 'Journal', value: 'journal'},
              {title: 'Contact', value: 'contact'},
            ]},
            validation: Rule => Rule.required()}),
        ],
      })],
      initialValue: [
        {_key: 'work', label: 'Work', target: 'work'},
        {_key: 'about', label: 'About', target: 'about'},
        {_key: 'journal', label: 'Journal', target: 'journal'},
        {_key: 'contact', label: 'Contact', target: 'contact'},
      ],
validation: Rule => Rule.required().length(4).custom(items => {
  const targets = (items ?? []).map(item =>
    (item as {target?: string})?.target
  )
  return ['work', 'about', 'journal', 'contact'].every(target =>
    targets.includes(target)
  ) || 'Include each navigation target exactly once.'
}),
    }),
    defineField({
      name: 'footerText',
      title: 'Footer text',
      type: 'string',
      initialValue: 'Anomaly Archive design prototype',
    }),
  ],
})