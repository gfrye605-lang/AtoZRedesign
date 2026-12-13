export const defaultBase = '/AtoZRedesign/'

export function previewBase(value = defaultBase) {
  // Only unambiguous, absolute directory paths. No host, escapes or dot segments.
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)+$/.test(value)) {
    throw new Error('PAGES_BASE_PATH must be a repository directory such as /AtoZRedesign/')
  }
  return value
}

export function previewUrl(base: string, reference: string, page = false) {
  if (reference.startsWith('#')) return reference
  if (
    !/^\/(?!\/)/.test(reference) ||
    /[\\%]/.test(reference.split(/[?#]/)[0]) ||
    reference.split('/').some((segment) => segment === '.' || segment === '..')
  ) {
    throw new Error('Expected a site-local reference')
  }
  const path = reference.split(/[?#]/)[0]
  return (
    base + path.slice(1) + (page && !path.endsWith('/') ? '/' : '') + reference.slice(path.length)
  )
}

export const previewPolicy =
  "default-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; img-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'"
