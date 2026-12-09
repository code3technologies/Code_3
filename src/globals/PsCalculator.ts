import type { GlobalConfig } from 'payload'
import { isAdmin } from '@/access/isAdmin'

// Settings for the Procurement & Supply (PS) calculator served at
// pscalculator.code3.ae. Only admins can read or edit these through the API;
// the calculator reads them server-side, so the day rates are never sent to
// the visitor's browser.

const rateField = (name: string, label: string) => ({
  name,
  label,
  type: 'number' as const,
  min: 0,
  admin: { width: '25%' },
})

export const PsCalculator: GlobalConfig = {
  slug: 'ps-calculator',
  label: 'PS Calculator',
  admin: {
    group: 'PS Calculator',
    description:
      'Rates and options for the Procurement & Supply calculator at pscalculator.code3.ae. Changes apply on the next calculation.',
    hideAPIURL: true,
  },
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'currency', type: 'text', defaultValue: 'AED', required: true, admin: { width: '33%' } },
        {
          name: 'vatPercent',
          label: 'VAT %',
          type: 'number',
          defaultValue: 5,
          min: 0,
          max: 100,
          admin: { width: '33%' },
        },
        {
          name: 'showBreakdown',
          label: 'Show cost breakdown to visitors',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '33%', style: { alignSelf: 'center' } },
        },
      ],
    },
    {
      name: 'categories',
      label: 'Categories and day rates',
      type: 'array',
      minRows: 1,
      admin: {
        description: 'Each category appears in the dropdown. Day rates are per person, per day.',
        initCollapsed: false,
      },
      defaultValue: ['ICT', 'ELV', 'AV', 'Cyber Security', 'Cloud'].map((name) => ({ name })),
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          type: 'row',
          fields: [
            rateField('technicianRate', 'Technician / day'),
            rateField('l1Rate', 'L1 Engineer / day'),
            rateField('l2Rate', 'L2 Engineer / day'),
            rateField('l3Rate', 'L3 Engineer / day'),
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'cablingMode',
              label: 'Cabling charged as',
              type: 'select',
              defaultValue: 'fixed',
              options: [
                { label: 'Fixed amount', value: 'fixed' },
                { label: '% of labour cost', value: 'percent' },
              ],
              admin: { width: '50%' },
            },
            {
              name: 'cablingValue',
              label: 'Cabling amount or %',
              type: 'number',
              min: 0,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'locations',
      label: 'Locations',
      type: 'array',
      minRows: 1,
      admin: { description: 'Surcharge % is added on top of labour and cabling (0 for none).' },
      defaultValue: [
        'Dubai',
        'Abu Dhabi',
        'Sharjah',
        'Ajman',
        'Umm Al Quwain',
        'Ras Al Khaimah',
        'Fujairah',
      ].map((name) => ({ name, surchargePercent: 0 })),
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'surchargePercent',
              label: 'Surcharge %',
              type: 'number',
              defaultValue: 0,
              min: 0,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'note',
      label: 'Note shown under the result',
      type: 'textarea',
      defaultValue:
        'This is an indicative estimate. Final pricing is confirmed in a formal quotation after a scope review.',
    },
  ],
}
