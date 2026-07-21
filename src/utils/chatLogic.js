// Lightweight rule-based chat brain — no AI, no API costs.
// Knows: site FAQ + the live product catalog (passed in from caller).

const arr = (v) => Array.isArray(v) ? v : v ? [v] : []

// ----- FAQ rules: keywords → reply -----
const FAQ_RULES = [
  {
    match: /\b(hi|hello|hey|namaste|hola)\b/i,
    reply: () => "Hello! Welcome to Eyzo. How can I help today? I can find frames, share our policies, or point you to the Maison.",
  },
  {
    match: /\b(thank|thanks|cheers|appreciate)\b/i,
    reply: () => "My pleasure. Tap the WhatsApp button anytime — we're a message away.",
  },
  {
    match: /\b(return|refund|exchange|exchange policy)\b/i,
    reply: () =>
      "We offer a graceful 14-day exchange. If a piece isn't right, message us within 14 days of delivery and we'll arrange the return. Original packaging, papers and case must accompany it.",
  },
  {
    match: /\b(deliver|delivery|shipping|courier|tracking)\b/i,
    reply: () =>
      "White-glove, fully-insured delivery across India — complimentary on every order. Most orders reach within 2–5 business days; metropolitan addresses are faster.",
  },
  {
    match: /\b(authentic|original|genuine|real|fake|copy)\b/i,
    reply: () =>
      "Every piece is sourced from authorised distributors of the houses we carry. Original packaging, brand papers and our atelier's certificate accompany every order.",
  },
  {
    match: /\b(payment|pay|cod|cash|emi|installment|installments)\b/i,
    reply: () =>
      "We accept all major cards, UPI, and net-banking. EMI options are available at checkout for orders above ₹5,000.",
  },
  {
    match: /\b(prescription|rx|power|optical|lens fitting|lens swap)\b/i,
    reply: () =>
      "Most of our optical frames are prescription-ready. Visit our store or message us on WhatsApp with your prescription and we'll arrange the lenses.",
  },
  {
    match: /\b(store|boutique|address|visit|location|where are you|come to)\b/i,
    reply: () =>
      "You can find us — head to our Connect page (https://eyzo.in/connect) for the WhatsApp Channel, Instagram and Google Maps location.",
  },
  {
    match: /\b(whatsapp|chat|call|phone|number)\b/i,
    reply: () =>
      "Tap the green WhatsApp bubble at the bottom-right of any page, or visit https://eyzo.in/connect to reach us across all channels.",
  },
  {
    match: /\b(instagram|insta|ig|social)\b/i,
    reply: () =>
      "Follow @clearvisioneyewear on Instagram — link is on our Connect page (https://eyzo.in/connect).",
  },
  {
    match: /\b(brand|brands|house|houses|labels|makers)\b/i,
    reply: () =>
      "We curate from many houses — Ray-Ban, Cartier, Tom Ford, Persol, Gucci, Burberry and more. Visit the 'Shop by Brand' section on the homepage to see all of them.",
  },
  {
    match: /\b(size|sizing|fit|face shape|too big|too small|width)\b/i,
    reply: () =>
      "Each product page lists frame dimensions. Unsure? Send your face measurements on WhatsApp and our atelier will suggest the right silhouette.",
  },
  {
    match: /\b(warranty|guarantee)\b/i,
    reply: () =>
      "Every piece comes with the manufacturer's original warranty plus Eyzo's authenticity guarantee.",
  },
  {
    match: /\b(price|prices|cost|how much|range|budget)\b/i,
    reply: () =>
      "Pieces span across price points. Tell me a budget or a style and I'll show you what fits — try: 'aviators under 10000' or 'tom ford sunglasses'.",
  },
]

// Quick-tap suggestion chips on first open
export const QUICK_CHIPS = [
  'Find sunglasses for men',
  'Show me aviators',
  'Return policy',
  'Where do you deliver?',
  'Are products authentic?',
  'Contact on WhatsApp',
]

// Detect product-search intent + extract filters
function parseProductIntent(text, products) {
  const t = text.toLowerCase()

  // Shapes
  const SHAPES = ['aviator', 'wayfarer', 'round', 'square', 'cat-eye', 'cateye', 'geometric', 'oval', 'navigator', 'rectangle']
  // Genders
  const GENDER_WORDS = {
    men: ['men', 'mens', "men's", 'male', 'gent', 'guys', 'him'],
    women: ['women', 'womens', "women's", 'female', 'ladies', 'her'],
    kids: ['kid', 'kids', 'child', 'children'],
  }
  // Categories
  const CAT_WORDS = {
    sunglasses: ['sunglass', 'sunglasses', 'shades', 'sun glass', 'sun', 'sunnies'],
    'optical-frames': ['optical', 'prescription', 'rx', 'eyeglasses', 'specs'],
  }
  // Colours, materials, frame & lens types (match what admin offers)
  // Base colour vocabulary + every colour actually present on a product
  const BASE_COLORS = ['black', 'brown', 'crystal clear', 'crystal', 'gold', 'dark grey', 'dark gray', 'grey', 'gray', 'dark brown', 'clear', 'silver', 'rose gold', 'tortoise', 'blue', 'green', 'red', 'pink', 'yellow', 'orange', 'purple', 'white', 'transparent', 'gunmetal', 'bronze', 'rose']
  const productColors = new Set()
  for (const p of products) {
    for (const c of [...arr(p.frameColors), ...arr(p.lensColors), ...arr(p.colors)]) {
      if (c) productColors.add(String(c).toLowerCase())
    }
  }
  const COLORS = [...new Set([...BASE_COLORS, ...productColors])]
  const MATERIALS = ['acetate', 'titanium', 'metal', 'wood', 'stainless steel', 'stainless-steel', 'aluminum', 'aluminium', 'tr-90', 'tr90']
  const FRAME_TYPES = ['full frame', 'full-frame', 'semi frame', 'semi-frame', 'rimless', 'browline']
  const LENS_TYPES = ['photochromic', 'polarized', 'polarised', 'tinted', 'gradient', 'mirrored', 'anti-reflective', 'blue-light', 'blue light', 'uv-400', 'uv400']

  const filters = {}
  for (const s of SHAPES) {
    if (t.includes(s)) {
      filters.shape = s.replace('cateye', 'cat-eye')
      break
    }
  }
  // Colour (matched against frame OR lens colour) — longest first so "dark brown" beats "brown"
  for (const c of [...COLORS].sort((a, b) => b.length - a.length)) {
    if (t.includes(c)) { filters.color = c; break }
  }
  // Typo / partial tolerance: match a query word against the start of a colour
  // (so "yello" → "yellow", "tort" → "tortoise"). Min 3 chars to avoid noise.
  if (!filters.color) {
    const qWords = t.split(/[^a-z]+/).filter((w) => w.length >= 3)
    for (const c of COLORS) {
      if (qWords.some((w) => c.startsWith(w) || (w.length >= 4 && w.startsWith(c)))) {
        filters.color = c
        break
      }
    }
  }
  for (const m of [...MATERIALS].sort((a, b) => b.length - a.length)) {
    if (t.includes(m)) { filters.material = m; break }
  }
  for (const f of [...FRAME_TYPES].sort((a, b) => b.length - a.length)) {
    if (t.includes(f)) { filters.frameType = f; break }
  }
  for (const l of [...LENS_TYPES].sort((a, b) => b.length - a.length)) {
    if (t.includes(l)) { filters.lensType = l; break }
  }
  for (const [g, syns] of Object.entries(GENDER_WORDS)) {
    if (syns.some((w) => t.includes(w))) { filters.gender = g; break }
  }
  for (const [c, syns] of Object.entries(CAT_WORDS)) {
    if (syns.some((w) => t.includes(w))) { filters.category = c; break }
  }

  // Brand: scan known brands from the catalog
  const brands = [...new Set(products.map((p) => (p.brand || '').trim()).filter(Boolean))]
  for (const b of brands) {
    if (t.includes(b.toLowerCase())) { filters.brand = b; break }
  }

  // Budget: "under 5000", "below 10k"
  const budgetMatch = t.match(/(?:under|below|less than|<)\s*(?:rs\.?|₹)?\s*([\d,]+)\s*(k)?/i)
  if (budgetMatch) {
    let v = Number(budgetMatch[1].replace(/,/g, ''))
    if (budgetMatch[2]) v *= 1000
    filters.maxPrice = v
  }

  // Generic product-search trigger words
  const isProductIntent =
    Object.keys(filters).length > 0 ||
    /\b(show|find|looking|search|recommend|suggest|want|need)\b/i.test(t)

  if (!isProductIntent) return null

  // Apply filters to catalogue
  let list = [...products]
  if (filters.shape) list = list.filter((p) => arr(p.shape).includes(filters.shape))
  if (filters.gender) {
    list = list.filter((p) => {
      const g = arr(p.gender)
      return g.length === 0 ? filters.gender === 'unisex' : g.includes(filters.gender) || g.includes('unisex')
    })
  }
  if (filters.category) list = list.filter((p) => arr(p.category).includes(filters.category))
  if (filters.brand) list = list.filter((p) => (p.brand || '').toLowerCase() === filters.brand.toLowerCase())
  if (filters.color) {
    const norm = filters.color.replace('gray', 'grey')
    list = list.filter((p) => {
      const cols = [...arr(p.frameColors), ...arr(p.lensColors), ...arr(p.colors)]
        .map((c) => (c || '').toLowerCase().replace('gray', 'grey'))
      return cols.some((c) => c.includes(norm) || norm.includes(c))
    })
  }
  if (filters.material) {
    const norm = filters.material.replace(/\s+/g, '-').replace('aluminium', 'aluminum').replace('tr90', 'tr-90')
    list = list.filter((p) => arr(p.materials).some((m) => (m || '').toLowerCase().includes(norm) || norm.includes((m || '').toLowerCase())))
  }
  if (filters.frameType) {
    const norm = filters.frameType.replace(/\s+/g, '-')
    list = list.filter((p) => arr(p.frameType).some((f) => (f || '').toLowerCase() === norm))
  }
  if (filters.lensType) {
    const norm = filters.lensType.replace(/\s+/g, '-').replace('polarised', 'polarized').replace('uv400', 'uv-400')
    list = list.filter((p) => arr(p.lensType).some((l) => (l || '').toLowerCase() === norm))
  }
  if (filters.maxPrice) {
    list = list.filter((p) => {
      const effective = p.discountedPrice != null && p.discountedPrice < p.price ? p.discountedPrice : p.price
      return effective <= filters.maxPrice
    })
  }

  return { filters, results: list.slice(0, 6) }
}

// Build a /shop URL from filters
function buildShopUrl(filters) {
  const params = new URLSearchParams()
  if (filters.category) params.set('category', filters.category)
  if (filters.gender) params.set('gender', filters.gender)
  if (filters.shape) params.set('shape', filters.shape)
  if (filters.brand) params.set('brand', filters.brand)
  if (filters.material) params.set('material', filters.material.replace(/\s+/g, '-'))
  if (filters.frameType) params.set('frameType', filters.frameType.replace(/\s+/g, '-'))
  if (filters.lensType) params.set('lensType', filters.lensType.replace(/\s+/g, '-').replace('polarised', 'polarized'))
  if (filters.frameColor) params.set('frameColor', filters.frameColor)
  return '/shop' + (params.toString() ? `?${params}` : '')
}

// Main entry point
export function answer(text, { products = [] } = {}) {
  const cleaned = text.trim()
  if (!cleaned) return [{ kind: 'text', body: "Tell me what you're looking for and I'll help." }]

  // 1) FAQ keyword pass
  for (const rule of FAQ_RULES) {
    if (rule.match.test(cleaned)) {
      return [{ kind: 'text', body: rule.reply() }]
    }
  }

  // 2) Product-search intent
  const intent = parseProductIntent(cleaned, products)
  if (intent) {
    const blocks = []
    if (intent.results.length === 0) {
      blocks.push({
        kind: 'text',
        body:
          "I couldn't find a piece matching that. Try a different brand, shape or budget — or message us on WhatsApp for a hand-picked suggestion.",
      })
    } else {
      const labelParts = []
      if (intent.filters.brand) labelParts.push(intent.filters.brand)
      if (intent.filters.color) labelParts.push(intent.filters.color)
      if (intent.filters.material) labelParts.push(intent.filters.material)
      if (intent.filters.gender) labelParts.push(intent.filters.gender)
      if (intent.filters.shape) labelParts.push(intent.filters.shape + 's')
      if (intent.filters.frameType) labelParts.push(intent.filters.frameType)
      if (intent.filters.lensType) labelParts.push(intent.filters.lensType)
      if (intent.filters.category) labelParts.push(intent.filters.category.replace('-', ' '))
      if (intent.filters.maxPrice) labelParts.push(`under ₹${intent.filters.maxPrice.toLocaleString('en-IN')}`)
      const summary = labelParts.length
        ? `Found ${intent.results.length}+ ${labelParts.join(' · ')} piece${intent.results.length === 1 ? '' : 's'}:`
        : `Here are a few you might like:`
      blocks.push({ kind: 'text', body: summary })
      blocks.push({ kind: 'products', items: intent.results })
      blocks.push({
        kind: 'link',
        href: buildShopUrl(intent.filters),
        label: 'See all matching pieces →',
      })
    }
    return blocks
  }

  // 3) Fallback
  return [
    {
      kind: 'text',
      body:
        "I'm not quite sure how to help with that — but here are things I'm great at. You can also tap the WhatsApp button for a human.",
    },
    { kind: 'chips', items: QUICK_CHIPS },
  ]
}

export function greeting() {
  return [
    {
      kind: 'text',
      body:
        "Hello — I can help you find frames, answer questions on delivery, returns and authenticity, or point you to the right page.",
    },
    { kind: 'chips', items: QUICK_CHIPS },
  ]
}
