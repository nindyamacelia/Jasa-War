import type { CollectionConfig } from 'payload'
import { privateCmsCollection } from '../lib/cms-access'

export const Tags: CollectionConfig = {
  slug: 'tags',
  access: privateCmsCollection,
  admin: {
    useAsTitle: 'name',
  },
  tags: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
