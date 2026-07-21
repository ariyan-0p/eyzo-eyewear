import { api } from './api'

export const bannerApi = {
  // Public list (active only) — optional placement filter
  list: (placement) => {
    const q = placement ? `?placement=${placement}` : ''
    return api.get(`/banners${q}`)
  },
  // Admin list (all incl. inactive)
  listAll: () => api.get('/banners?all=true'),
  get: (id) => api.get(`/banners/${id}`),
  create: (data) => api.post('/banners', data),
  update: (id, data) => api.put(`/banners/${id}`, data),
  remove: (id) => api.delete(`/banners/${id}`),
  uploadDesktop: (id, file) => api.upload(`/banners/${id}/image-desktop`, file),
  uploadMobile: (id, file) => api.upload(`/banners/${id}/image-mobile`, file),
  uploadVideo: (id, file) => api.upload(`/banners/${id}/video`, file, 'video'),
}

export const PLACEMENTS = [
  { value: 'hero', label: 'Hero Carousel', desktopHint: 'Wide 21:9 or 16:9, ~1920px wide', mobileHint: '4:5 or 1:1, ~900px wide' },
  { value: 'mid-promo', label: 'Mid-Page Promo', desktopHint: 'Half-width 16:9 or 4:3', mobileHint: '4:5' },
  { value: 'brand-spotlight', label: 'Brand Spotlight', desktopHint: '4:3 lifestyle shot', mobileHint: '4:5' },
  { value: 'shop-the-look', label: 'Shop the Look', desktopHint: '16:9 lifestyle banner', mobileHint: '4:5' },
  { value: 'video-block', label: 'Video Block', desktopHint: 'Background image (16:9)', mobileHint: '16:9 or 1:1' },
]
