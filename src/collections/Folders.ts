import type { CollectionConfig } from 'payload'
import { privateCmsCollection } from '../lib/cms-access'

export const Folders: CollectionConfig = {
  slug: 'folders',
  access: privateCmsCollection,
  admin: {
    useAsTitle: 'name',
  },
  folders: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
