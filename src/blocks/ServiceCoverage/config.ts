import type { Block } from 'payload'

export const ServiceCoverage: Block = {
  slug: 'serviceCoverage',
  interfaceName: 'ServiceCoverageBlock',
  labels: {
    singular: 'Service Coverage Area',
    plural: 'Service Coverage Areas',
  },
  fields: [
    {
      name: 'badge',
      type: 'text',
      label: 'Badge Text',
      defaultValue: 'SERVICE COVERAGE',
      localized: true,
    },
    {
      name: 'title',
      type: 'text',
      label: 'Title',
      required: true,
      defaultValue: 'Areas We Cover',
      localized: true,
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtitle',
      localized: true,
    },
    {
      name: 'areas',
      type: 'array',
      label: 'Covered Areas',
      minRows: 1,
      fields: [
        { name: 'name', type: 'text', required: true, localized: true },
        {
          name: 'link',
          type: 'text',
          label: 'Link (optional)',
          admin: {
            description: 'Path of a page for this area, e.g. /service/video-conferencing-solutions-abu-dhabi-uae. Leave empty for plain text.',
          },
        },
      ],
    },
    {
      name: 'note',
      type: 'text',
      label: 'Fine Print',
      admin: { description: 'e.g. "Onsite visits scheduled within 24-48 hours of confirmation."' },
      localized: true,
    },
  ],
}
