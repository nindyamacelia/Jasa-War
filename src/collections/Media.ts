import type { CollectionConfig } from 'payload'

import { createFolderField, createTagField } from 'payload'
import { privateCmsCollection } from '../lib/cms-access'

export const Media: CollectionConfig = {
  slug: 'media',
  access: privateCmsCollection,
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
  },
}
