import { APIError, type CollectionConfig } from 'payload'
import { cmsAdminOnly, isAllowedAdminUser } from '../lib/cms-access'

export const Admins: CollectionConfig = {
  slug: 'admins',
  access: {
    admin: cmsAdminOnly,
    create: () => false,
    delete: cmsAdminOnly,
    read: cmsAdminOnly,
    update: cmsAdminOnly,
    unlock: cmsAdminOnly,
  },
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (!isAllowedAdminUser(user)) {
          throw new APIError('Akses admin tidak diizinkan.', 403)
        }
      },
    ],
    afterMe: [
      ({ req }) => {
        if (!cmsAdminOnly({ req })) {
          throw new APIError('Akses admin tidak diizinkan.', 403)
        }
      },
    ],
    refresh: [
      ({ user }) => {
        if (!isAllowedAdminUser(user)) {
          throw new APIError('Akses admin tidak diizinkan.', 403)
        }
      },
    ],
  },
  versions: false,
}
