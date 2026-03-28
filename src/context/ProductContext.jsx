import { createContext, useContext, useState, useCallback } from 'react'
import { products as defaultProducts, collections as defaultCollections } from '../data/products'

const ProductContext = createContext(null)
const PRODUCTS_KEY = 'eyzo-products'
const CATEGORIES_KEY = 'eyzo-categories'
const SEED_VERSION_KEY = 'eyzo-seed-v'
const CURRENT_SEED_VERSION = 2

const DEFAULT_CATEGORIES = [
  { _id: 'cat-1', name: 'Sunglasses', slug: 'sunglasses', description: "Iconic shades from the world's finest houses", gradient: 'linear-gradient(145deg, #1a1a1a, #2a2a2a, #1a1a1a)', image: '', order: 1 },
  { _id: 'cat-2', name: 'Optical Frames', slug: 'optical', description: 'Prescription-ready frames with designer elegance', gradient: 'linear-gradient(145deg, #222222, #333333, #222222)', image: '', order: 2 },
  { _id: 'cat-3', name: 'Sport Eyewear', slug: 'sport', description: 'Engineered for athletes by the best in the game', gradient: 'linear-gradient(145deg, #1e1e1e, #2e2e2e, #1e1e1e)', image: '', order: 3 },
  { _id: 'cat-4', name: 'Luxury Collection', slug: 'luxury', description: 'Exclusive pieces from Tom Ford, Gucci & more', gradient: 'linear-gradient(145deg, #252525, #353535, #252525)', image: '', order: 4 },
  { _id: 'cat-5', name: 'New Arrivals', slug: 'new-arrivals', description: 'The latest drops from top brands', gradient: 'linear-gradient(145deg, #1a1a2e, #2a2a3e, #1a1a2e)', image: '', order: 5 },
]

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.error('localStorage save failed (likely quota exceeded):', e)
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function toSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function toBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.readAsDataURL(file)
  })
}

function matchId(product, id) {
  return String(product._id || product.id) === String(id)
}

function needsReseed() {
  const v = Number(localStorage.getItem(SEED_VERSION_KEY) || 0)
  if (v < CURRENT_SEED_VERSION) {
    localStorage.removeItem(PRODUCTS_KEY)
    localStorage.removeItem(CATEGORIES_KEY)
    localStorage.setItem(SEED_VERSION_KEY, String(CURRENT_SEED_VERSION))
    return true
  }
  return false
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(() => {
    needsReseed()
    return loadJSON(PRODUCTS_KEY, defaultProducts)
  })
  const [categories, setCategories] = useState(() => loadJSON(CATEGORIES_KEY, DEFAULT_CATEGORIES))

  const persist = (key, data) => { saveJSON(key, data); return data }

  // --- Products ---
  const addProduct = useCallback((productData) => {
    const created = { ...productData, _id: uid(), id: uid() }
    setProducts((prev) => {
      const next = [...prev, created]
      persist(PRODUCTS_KEY, next)
      return next
    })
    return created
  }, [])

  const updateProduct = useCallback((id, updates) => {
    let updated
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (matchId(p, id)) {
          updated = { ...p, ...updates }
          return updated
        }
        return p
      })
      persist(PRODUCTS_KEY, next)
      return next
    })
    return updated
  }, [])

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => {
      const next = prev.filter((p) => !matchId(p, id))
      persist(PRODUCTS_KEY, next)
      return next
    })
  }, [])

  const uploadImage = useCallback(async (id, file) => {
    const base64 = await toBase64(file)
    let updated
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (matchId(p, id)) {
          updated = { ...p, image: base64 }
          return updated
        }
        return p
      })
      persist(PRODUCTS_KEY, next)
      return next
    })
    return updated
  }, [])

  const uploadTryOnImage = useCallback(async (id, file) => {
    const base64 = await toBase64(file)
    let updated
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (matchId(p, id)) {
          updated = { ...p, tryOnImage: base64 }
          return updated
        }
        return p
      })
      persist(PRODUCTS_KEY, next)
      return next
    })
    return updated
  }, [])

  const uploadModel3d = useCallback(async (id, file) => {
    const url = URL.createObjectURL(file)
    let updated
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (matchId(p, id)) {
          updated = { ...p, model3d: url, model3dName: file.name }
          return updated
        }
        return p
      })
      persist(PRODUCTS_KEY, next)
      return next
    })
    return updated
  }, [])

  // --- Categories ---
  const addCategory = useCallback((data) => {
    const created = {
      _id: uid(),
      name: data.name,
      slug: toSlug(data.name),
      description: data.description || '',
      gradient: data.gradient || 'linear-gradient(145deg, #1a1a1a, #2a2a2a, #1a1a1a)',
      image: '',
      order: data.order ?? 0,
    }
    setCategories((prev) => {
      const next = [...prev, created]
      persist(CATEGORIES_KEY, next)
      return next
    })
    return created
  }, [])

  const updateCategory = useCallback((id, data) => {
    let updated
    setCategories((prev) => {
      const next = prev.map((c) => {
        if (c._id === id) {
          updated = {
            ...c,
            ...data,
            slug: data.name ? toSlug(data.name) : c.slug,
          }
          return updated
        }
        return c
      })
      persist(CATEGORIES_KEY, next)
      return next
    })
    return updated
  }, [])

  const deleteCategory = useCallback((id) => {
    const cat = categories.find((c) => c._id === id)
    if (cat) {
      const count = products.filter((p) => p.category === cat.slug).length
      if (count > 0) {
        throw new Error(`Cannot delete: ${count} product(s) are in this category. Reassign them first.`)
      }
    }
    setCategories((prev) => {
      const next = prev.filter((c) => c._id !== id)
      persist(CATEGORIES_KEY, next)
      return next
    })
  }, [categories, products])

  const uploadCategoryImage = useCallback(async (id, file) => {
    const base64 = await toBase64(file)
    let updated
    setCategories((prev) => {
      const next = prev.map((c) => {
        if (c._id === id) {
          updated = { ...c, image: base64 }
          return updated
        }
        return c
      })
      persist(CATEGORIES_KEY, next)
      return next
    })
    return updated
  }, [])

  // --- Derived data ---
  const collections = categories
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((cat) => ({
      id: cat.slug,
      title: cat.name,
      subtitle: cat.description,
      gradient: cat.gradient,
      image: cat.image,
      count: products.filter((p) => p.category === cat.slug).length,
    }))

  const categoryFilterList = [
    { id: 'all', name: 'All', slug: 'all', label: 'ALL' },
    ...categories
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((c) => ({ id: c.slug, name: c.name, slug: c.slug, label: c.name.toUpperCase() })),
  ]

  const refetch = useCallback(() => {}, [])

  return (
    <ProductContext.Provider
      value={{
        products,
        categories,
        categoryFilterList,
        collections,
        loading: false,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadImage,
        uploadTryOnImage,
        uploadModel3d,
        addCategory,
        updateCategory,
        deleteCategory,
        uploadCategoryImage,
        refetch,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}

export const useProducts = () => {
  const ctx = useContext(ProductContext)
  if (!ctx) throw new Error('useProducts must be used within ProductProvider')
  return ctx
}
