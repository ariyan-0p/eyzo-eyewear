import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api'

const ProductContext = createContext(null)

function matchId(product, id) {
  return String(product._id || product.id) === String(id)
}

// Convert a data URL ("data:image/jpeg;base64,...") to a File for upload
function dataUrlToFile(dataUrl, filename = 'photo.jpg') {
  const [meta, b64] = dataUrl.split(',')
  const mime = meta.match(/:(.*?);/)[1]
  const bin = atob(b64)
  const len = bin.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i)
  return new File([bytes], filename, { type: mime })
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [prods, cats] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ])
      setProducts(prods)
      setCategories(cats)
    } catch (err) {
      setError(err.message)
      console.error('Failed to load products/categories:', err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refetch()
  }, [refetch])

  // --- Products ---
  const addProduct = useCallback(async (data) => {
    const created = await api.post('/products', data)
    setProducts((prev) => [...prev, created])
    return created
  }, [])

  const updateProduct = useCallback(async (id, updates) => {
    const updated = await api.put(`/products/${id}`, updates)
    setProducts((prev) => prev.map((p) => (matchId(p, id) ? updated : p)))
    return updated
  }, [])

  const deleteProduct = useCallback(async (id) => {
    await api.delete(`/products/${id}`)
    setProducts((prev) => prev.filter((p) => !matchId(p, id)))
  }, [])

  const uploadImage = useCallback(async (id, fileOrDataUrl) => {
    const file = typeof fileOrDataUrl === 'string'
      ? dataUrlToFile(fileOrDataUrl)
      : fileOrDataUrl
    const updated = await api.upload(`/products/${id}/image`, file)
    setProducts((prev) => prev.map((p) => (matchId(p, id) ? updated : p)))
    return updated
  }, [])

  // Upload a single video / GIF / image file (raw — no client-side processing)
  // Appends to the product's images array. Storefront detects video vs image by extension.
  const uploadProductMedia = useCallback(async (id, file) => {
    const updated = await api.uploadMedia(`/products/${id}/media`, file)
    setProducts((prev) => prev.map((p) => (matchId(p, id) ? updated : p)))
    return updated
  }, [])

  // Upload multiple images, return updated product with images: [urls...]
  const setProductImages = useCallback(async (id, imageEntries) => {
    // imageEntries: array of data URLs or remote URLs
    const remoteUrls = []
    for (const entry of imageEntries) {
      if (typeof entry !== 'string') continue
      if (entry.startsWith('data:')) {
        // Upload as a fresh file
        const file = dataUrlToFile(entry)
        const updated = await api.upload(`/products/${id}/image`, file)
        // Backend returns the product with `image` set to the latest uploaded path
        if (updated?.image) remoteUrls.push(updated.image)
      } else {
        // Already a server path — preserve it
        remoteUrls.push(entry)
      }
    }

    // Persist final ordered images array + hero
    const updated = await api.put(`/products/${id}`, {
      images: remoteUrls,
      image: remoteUrls[0] || '',
    })
    setProducts((prev) => prev.map((p) => (matchId(p, id) ? updated : p)))
    return updated
  }, [])

  // --- Categories ---
  const addCategory = useCallback(async (data) => {
    const created = await api.post('/categories', data)
    setCategories((prev) => [...prev, { ...created, productCount: 0 }])
    return created
  }, [])

  const updateCategory = useCallback(async (id, data) => {
    const updated = await api.put(`/categories/${id}`, data)
    setCategories((prev) => prev.map((c) => (c._id === id ? { ...c, ...updated } : c)))
    return updated
  }, [])

  const deleteCategory = useCallback(async (id) => {
    await api.delete(`/categories/${id}`)
    setCategories((prev) => prev.filter((c) => c._id !== id))
  }, [])

  const uploadCategoryImage = useCallback(async (id, file) => {
    const updated = await api.upload(`/categories/${id}/image`, file)
    setCategories((prev) => prev.map((c) => (c._id === id ? { ...c, ...updated } : c)))
    return updated
  }, [])

  // --- Derived data ---
  const collections = categories
    .filter((c) => c.showOnHomepage !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((cat) => ({
      id: cat.slug,
      title: cat.name,
      subtitle: cat.description,
      gradient: cat.gradient,
      image: cat.image,
      count: cat.productCount ?? products.filter((p) => p.category === cat.slug).length,
    }))

  const categoryFilterList = [
    { id: 'all', name: 'All', slug: 'all', label: 'ALL' },
    ...[...categories]
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((c) => ({ id: c.slug, name: c.name, slug: c.slug, label: c.name.toUpperCase() })),
  ]

  return (
    <ProductContext.Provider
      value={{
        products,
        categories,
        categoryFilterList,
        collections,
        loading,
        error,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadImage,
        setProductImages,
        uploadProductMedia,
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
