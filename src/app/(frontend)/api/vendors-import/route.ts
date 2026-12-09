import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { parseSpreadsheet } from '@/utilities/parseSpreadsheet'
import { getPortalUser } from '@/utilities/getPortalUser'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const NAME_HEADER = /vendor|supplier|company|distributor/i
const PRODUCT_HEADER = /product|item|brand|categor|service|model|solution|descr/i

// Admin-only. Replaces the whole vendor directory with the rows of the
// uploaded sheet (first row = column headings).
export const POST = async (req: Request) => {
  const payload = await getPayload({ config })
  const user = await getPortalUser(payload, req.headers)
  if (user?.role !== 'admin') {
    return NextResponse.json({ ok: false, error: 'Only admins can import vendors.' }, { status: 403 })
  }

  const form = await req.formData()
  const file = form.get('file')
  if (!file || typeof file === 'string') {
    return NextResponse.json({ ok: false, error: 'No file uploaded.' }, { status: 400 })
  }

  let rows: string[][]
  try {
    rows = parseSpreadsheet(Buffer.from(await file.arrayBuffer()), file.name)
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 400 })
  }

  const nonEmpty = rows.filter((r) => r.some((c) => c))
  const headerRow = nonEmpty.shift()
  if (!headerRow || nonEmpty.length === 0) {
    return NextResponse.json({ ok: false, error: 'The sheet has no data rows under the heading row.' }, { status: 400 })
  }
  const headers = headerRow.map((h, i) => h || `Column ${i + 1}`)

  let nameCol = headers.findIndex((h) => NAME_HEADER.test(h))
  if (nameCol < 0) nameCol = headers.findIndex((h) => /name/i.test(h))
  if (nameCol < 0) nameCol = 0
  const productCols = headers.map((h, i) => (i !== nameCol && PRODUCT_HEADER.test(h) ? i : -1)).filter((i) => i >= 0)

  const now = new Date()
  const docs = nonEmpty
    .filter((r) => (r[nameCol] || '').trim())
    .map((r) => {
      const details = headers
        .map((label, i) => ({ id: randomBytes(12).toString('hex'), label, value: (r[i] || '').trim() }))
        .filter((d) => d.value)
      const name = r[nameCol].trim()
      const products = productCols.map((i) => r[i]).filter(Boolean).join(' | ')
      return {
        name,
        products,
        details,
        searchText: [name, products, ...details.map((d) => d.value)].filter(Boolean).join(' | '),
        createdAt: now,
        updatedAt: now,
      }
    })

  // Bulk write straight through the Mongo model: one round-trip instead of a
  // payload.create() per row, which would time out on a sheet of thousands.
  const model = payload.db.collections['vendors']
  await model.deleteMany({})
  if (docs.length) await model.insertMany(docs)

  return NextResponse.json({
    ok: true,
    imported: docs.length,
    skipped: nonEmpty.length - docs.length,
    vendorColumn: headers[nameCol],
    productColumns: productCols.map((i) => headers[i]),
  })
}
