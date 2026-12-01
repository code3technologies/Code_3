// Payload returns full media documents (every resized variant with its own
// url, width, height, mime type, file size and file name). When those are
// passed as props to client components, all of it is serialised into the
// page's HTML payload - ~570 media records on the homepage. Front-end
// components only read the fields below, so strip media docs down to them
// before handing data to the client. Server-only code (schema, meta tags)
// keeps reading the full documents it fetches itself.
const KEEP = ['id', 'url', 'alt', 'width', 'height', 'filename', 'mimeType', 'updatedAt', 'externalUrl', 'caption'] as const

const isMediaDoc = (v: Record<string, unknown>): boolean =>
  typeof v.mimeType === 'string' && 'filename' in v && ('url' in v || 'externalUrl' in v)

export function slimMedia<T>(value: T, seen: WeakMap<object, unknown> = new WeakMap()): T {
  if (!value || typeof value !== 'object') return value
  if (seen.has(value as object)) return seen.get(value as object) as T
  if (Array.isArray(value)) {
    const out: unknown[] = []
    seen.set(value, out)
    value.forEach((v) => out.push(slimMedia(v, seen)))
    return out as T
  }
  const obj = value as Record<string, unknown>
  if (isMediaDoc(obj)) {
    const out: Record<string, unknown> = {}
    for (const k of KEEP) if (obj[k] !== undefined && obj[k] !== null) out[k] = obj[k]
    seen.set(value as object, out)
    return out as T
  }
  // Leave anything that isn't a plain object (Dates, React elements, etc.) alone.
  const proto = Object.getPrototypeOf(obj)
  if (proto !== Object.prototype && proto !== null) return value
  const out: Record<string, unknown> = {}
  seen.set(value as object, out)
  for (const [k, v] of Object.entries(obj)) out[k] = slimMedia(v, seen)
  return out as T
}
