// Shared product-search helper used by SearchPanel + Shop page.
// - Builds a comprehensive word list from every searchable field
// - Multi-token: ALL whitespace-separated terms must match
// - Matches on WORD BOUNDARIES (exact word or word-prefix) so a token like
//   "miu" matches the brand "Miu Miu" but NOT a fragment inside "premium".
// - Light synonyms (e.g. "shade" → "sunglasses")
// - Run-on brand names ("tomford" → "Tom Ford") handled by a squished fallback
//   restricted to the identifying fields (brand / name / model).

const arr = (v) => (Array.isArray(v) ? v : v ? [v] : [])

const SYNONYMS = {
  shade: 'sunglasses',
  shades: 'sunglasses',
  sunnies: 'sunglasses',
  sun: 'sunglasses',
  specs: 'optical eyeglasses prescription',
  spectacle: 'optical eyeglasses prescription',
  spectacles: 'optical eyeglasses prescription',
  eyeglass: 'optical eyeglasses',
  eyeglasses: 'optical eyeglasses',
  rx: 'optical prescription',
  prescription: 'optical prescription',
  cateye: 'cat-eye',
}

// Lowercase alphanumerics only — "Tom-Ford" / "TOM FORD" → "tomford"
const squish = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '')

// Split a string into lowercase word tokens (letters + digits)
const wordsOf = (s) => (s || '').toLowerCase().match(/[a-z0-9]+/g) || []

// Build the set of all searchable words for a product
function buildWordSet(p) {
  const parts = [
    p.name, p.brand, p.tagline, p.modelNumber, p.description,
    ...arr(p.category), ...arr(p.gender), ...arr(p.shape),
    ...arr(p.materials), ...arr(p.frameType), ...arr(p.lensType),
    ...arr(p.frameColors), ...arr(p.lensColors), ...arr(p.colors),
    ...arr(p.features),
  ].filter(Boolean)

  const words = new Set()
  for (const part of parts) {
    for (const w of wordsOf(part)) words.add(w)
  }
  // Inject synonym targets when a trigger word is present
  for (const w of [...words]) {
    if (SYNONYMS[w]) for (const syn of wordsOf(SYNONYMS[w])) words.add(syn)
  }
  return words
}

// Tokenise a query → lowercase words, expanding synonyms
function tokensFromQuery(q) {
  const base = wordsOf(q)
  if (base.length === 0) return []
  const tokens = new Set()
  for (const tok of base) {
    tokens.add(tok)
    if (SYNONYMS[tok]) for (const w of wordsOf(SYNONYMS[tok])) tokens.add(w)
  }
  return [...tokens]
}

// A token matches a word set if some word equals it OR starts with it (prefix).
// Prefix lets partial typing work ("avi" → "aviator") without mid-word false hits.
function tokenHits(token, wordSet) {
  if (wordSet.has(token)) return true
  for (const w of wordSet) {
    if (w.length > token.length && w.startsWith(token)) return true
  }
  return false
}

/**
 * Filter a product list by a free-text query, ranked by relevance.
 */
export function searchProducts(products, query, { minLength = 1, limit = Infinity } = {}) {
  const q = (query || '').trim()
  if (q.length < minLength) return []

  const tokens = tokensFromQuery(q)
  if (tokens.length === 0) return []

  const squishedQuery = squish(q)

  const scored = []
  for (const p of products) {
    const words = buildWordSet(p)
    const topWords = new Set([
      ...wordsOf(p.brand), ...wordsOf(p.name), ...wordsOf(p.modelNumber),
    ])

    let matched = 0
    let score = 0
    for (const t of tokens) {
      if (tokenHits(t, words)) {
        matched++
        // Boost when the token identifies the brand / name / model
        score += tokenHits(t, topWords) ? 3 : 1
      }
    }

    // Run-on brand fallback ("tomford" → "Tom Ford"): match the squished query
    // against the squished identifying fields ONLY (never the description).
    if (matched < tokens.length && squishedQuery.length >= 4) {
      const topSquished = squish(`${p.brand || ''} ${p.name || ''} ${p.modelNumber || ''}`)
      if (topSquished.includes(squishedQuery)) {
        matched = tokens.length
        score += 4
      }
    }

    if (matched === tokens.length) {
      if (p.isFeatured) score += 0.5
      if (p.inStock === false) score -= 0.4
      scored.push({ product: p, score })
    }
  }

  scored.sort((a, b) => b.score - a.score)
  return scored.map((s) => s.product).slice(0, limit)
}

export function matchesQuery(product, query) {
  return searchProducts([product], query).length > 0
}
