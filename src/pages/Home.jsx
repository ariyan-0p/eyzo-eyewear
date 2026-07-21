import HeroCarousel from '../components/HeroCarousel'
import FeaturedProducts from '../components/FeaturedProducts'
import Collections from '../components/Collections'
import ShopByShape from '../components/ShopByShape'
import ShopByBrand from '../components/ShopByBrand'
import BrandStrip from '../components/BrandStrip'
import ServicesStrip from '../components/ServicesStrip'
import BannerSection from '../components/BannerSection'
import GenderedProductShelf from '../components/GenderedProductShelf'
import Newsletter from '../components/Newsletter'
import './Home.css'

export default function Home() {
  return (
    <main className="home">
      <HeroCarousel />

      <BannerSection placement="mid-promo" />

      <GenderedProductShelf
        mode="bestsellers"
        eyebrow="Bestsellers"
        title="Worn by the <em>Discerning</em>"
        subtitle="The pieces patrons return for. Tap to switch between men's and women's selections."
        featuredOnly
        excludeNew
      />

      <BannerSection placement="brand-spotlight" />

      <BannerSection placement="video-block" />

      <ShopByBrand />

      <ShopByShape />

      <FeaturedProducts />

      <BannerSection placement="shop-the-look" />

      <GenderedProductShelf
        mode="newest"
        eyebrow="New Arrivals"
        title="Fresh on the <em>Shelf</em>"
        subtitle="The latest silhouettes added to the atelier this season."
        limit={24}
        newOnly
      />

      <BrandStrip />

      <Collections />

      <ServicesStrip />

      <Newsletter />
    </main>
  )
}
