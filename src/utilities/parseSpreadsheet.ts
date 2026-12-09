import { inflateRawSync } from 'zlib'

// Minimal .xlsx / .csv reader for the vendor-list import, written in-house so
// the project doesn't take on a new spreadsheet dependency (and the lockfile
// churn that comes with it). Reads the first worksheet only and returns its
// rows as arrays of cell text. Formulas come back as their cached value.

export type SheetRows = string[][]

const readZipEntries = (buf: Buffer): Map<string, Buffer> => {
  // Locate the End Of Central Directory record (scan back from the end).
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('Not a valid .xlsx file (zip directory not found)')

  const count = buf.readUInt16LE(eocd + 10)
  let p = buf.readUInt32LE(eocd + 16)
  const out = new Map<string, Buffer>()

  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break
    const method = buf.readUInt16LE(p + 10)
    const compSize = buf.readUInt32LE(p + 20)
    const nameLen = buf.readUInt16LE(p + 28)
    const extraLen = buf.readUInt16LE(p + 30)
    const commentLen = buf.readUInt16LE(p + 32)
    const localOffset = buf.readUInt32LE(p + 42)
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen).replace(/\\/g, '/')

    const lNameLen = buf.readUInt16LE(localOffset + 26)
    const lExtraLen = buf.readUInt16LE(localOffset + 28)
    const start = localOffset + 30 + lNameLen + lExtraLen
    const data = buf.subarray(start, start + compSize)
    if (method === 0) out.set(name, Buffer.from(data))
    else if (method === 8) out.set(name, inflateRawSync(data))

    p += 46 + nameLen + extraLen + commentLen
  }
  return out
}

const decodeXml = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')

const textOf = (xml: string) =>
  decodeXml(Array.from(xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g), (m) => m[1]).join(''))

const colIndex = (ref: string) => {
  const letters = ref.replace(/\d+$/, '').toUpperCase()
  let n = 0
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64)
  return n - 1
}

const parseXlsx = (buf: Buffer): SheetRows => {
  const files = readZipEntries(buf)
  const str = (name: string) => files.get(name)?.toString('utf8')

  // Resolve the first sheet listed in the workbook to its file path.
  let sheetPath = 'xl/worksheets/sheet1.xml'
  const workbook = str('xl/workbook.xml')
  const rels = str('xl/_rels/workbook.xml.rels')
  const firstSheet = workbook?.match(/<sheet\b[^>]*\br:id="([^"]+)"/)
  if (firstSheet && rels) {
    const rel = Array.from(rels.matchAll(/<Relationship\b[^>]*>/g))
      .map((m) => m[0])
      .find((r) => r.includes(`Id="${firstSheet[1]}"`))
    const target = rel?.match(/Target="([^"]+)"/)?.[1]
    if (target) sheetPath = target.startsWith('/') ? target.slice(1) : `xl/${target}`
  }

  const sheet = str(sheetPath)
  if (!sheet) throw new Error('Could not find the first worksheet in the file')

  const shared = Array.from((str('xl/sharedStrings.xml') || '').matchAll(/<si>([\s\S]*?)<\/si>/g), (m) =>
    textOf(m[1]),
  )

  const rows: SheetRows = []
  for (const rowMatch of sheet.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row: string[] = []
    for (const c of rowMatch[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1]
      const inner = c[2] || ''
      const ref = attrs.match(/\br="([A-Z]+\d+)"/)?.[1]
      const type = attrs.match(/\bt="([^"]+)"/)?.[1]
      const v = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1]
      let value = ''
      if (type === 's' && v !== undefined) value = shared[Number(v)] ?? ''
      else if (type === 'inlineStr') value = textOf(inner)
      else if (type === 'b') value = v === '1' ? 'TRUE' : v === '0' ? 'FALSE' : ''
      else if (v !== undefined) value = decodeXml(v)
      const idx = ref ? colIndex(ref) : row.length
      row[idx] = value.trim()
    }
    rows.push(Array.from(row, (x) => x ?? ''))
  }
  return rows
}

const parseCsv = (text: string): SheetRows => {
  const rows: SheetRows = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const src = text.replace(/^﻿/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') quoted = false
      else field += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(field.trim())
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(field.trim())
      rows.push(row)
      row = []
      field = ''
    } else field += ch
  }
  if (field || row.length) {
    row.push(field.trim())
    rows.push(row)
  }
  return rows
}

export const parseSpreadsheet = (buf: Buffer, filename: string): SheetRows => {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.csv')) return parseCsv(buf.toString('utf8'))
  if (lower.endsWith('.xlsx')) return parseXlsx(buf)
  throw new Error('Please upload an .xlsx or .csv file (old .xls files: re-save as .xlsx first)')
}
