import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/access/isAdmin'
import { canSearchVendors } from '@/access/canSearchVendors'

// Vendor/product directory searched by employees at /vendor-finder. Rows are
// replaced wholesale by uploading the vendor Excel sheet from the Vendors
// list screen in the admin panel (see VendorImport + /api/vendors-import).
export const Vendors: CollectionConfig = {
  slug: 'vendors',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'products', 'updatedAt'],
    group: 'Employee Portal',
    hidden: ({ user }) => user?.role !== 'admin',
    components: {
      beforeList: ['@/components/VendorImport#VendorImport'],
    },
  },
  access: {
    read: canSearchVendors,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        const details = Array.isArray(data?.details) ? data.details : []
        data.searchText = [data?.name, data?.products, ...details.map((d: { value?: string }) => d?.value)]
          .filter(Boolean)
          .join(' | ')
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Vendor' },
    { name: 'products', type: 'textarea', label: 'Products / brands' },
    {
      name: 'details',
      type: 'array',
      label: 'All columns from the sheet',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'value', type: 'text' },
      ],
    },
    { name: 'searchText', type: 'text', index: true, admin: { hidden: true } },
  ],
  timestamps: true,
}
