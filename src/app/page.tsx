'use client'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import NatureBackground from '@/components/NatureBackground'
import ProductCard from '@/components/ProductCard'
import BuyModal from '@/components/BuyModal'
import axios from 'axios'
import {
  FiArrowRight, FiCheck, FiStar, FiTruck, FiShield, FiPhone,
} from 'react-icons/fi'
import { GiWheat, GiPlantSeed, GiTreehouse, GiSunflower, GiWateringCan, GiOakLeaf } from 'react-icons/gi'

interface Product {
  id: string
  _id?: string
  name: string
  description: string
  price: number
  unit: string
  image: string
  category: string
  stock: number
  rating: number
  reviews: number
  isFeatured: boolean
}

const DEFAULT_HERO = {
  title: 'Karpe Farm Agriculture',
  subtitle: 'Bringing you the freshest organic produce from Kamalpur, Shrirampur, Maharashtra. Grown with love, harvested with care — from our soil to your table.',
  description: '',
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [learnProduct, setLearnProduct] = useState<Product | null>(null)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [hero, setHero] = useState(DEFAULT_HERO)
  const [videoError, setVideoError] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 150])

  useEffect(() => {
    fetchProducts()
    fetchHero()
    checkAuth()
  }, [])

  async function fetchProducts() {
    try {
      const res = await axios.get('/api/products?featured=true')
      setProducts(res.data.products?.slice(0, 8) || [])
    } catch {}
    setLoadingProducts(false)
  }

  async function fetchHero() {
    try {
      const { data } = await axios.get('/api/admin/content?section=home')
      const c = data.content
      if (c) setHero({ title: c.title || DEFAULT_HERO.title, subtitle: c.subtitle || DEFAULT_HERO.subtitle, description: c.description })
    } catch {}
  }

  // The last word of the title gets its own green line
  const titleWords = hero.title.trim().split(/\s+/)
  const titleEnd = titleWords.length > 1 ? titleWords.pop() : ''

  async function checkAuth() {
    try {
      await axios.get('/api/auth/me')
      setIsLoggedIn(true)
    } catch {
      setIsLoggedIn(false)
    }
  }

  const features = [
    { icon: GiPlantSeed, title: '100% Organic', desc: 'All produce grown without harmful pesticides or chemicals', color: 'text-green-600', bg: 'bg-green-50' },
    { icon: GiWateringCan, title: 'Eco-Friendly', desc: 'Sustainable water and soil conservation practices', color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: FiTruck, title: 'Farm to Table', desc: 'Fresh produce delivered directly from our farm', color: 'text-orange-600', bg: 'bg-orange-50' },
    { icon: FiShield, title: 'Quality Assured', desc: 'Every product quality-checked before delivery', color: 'text-purple-600', bg: 'bg-purple-50' },
    { icon: GiTreehouse, title: 'Modern Farming', desc: 'Advanced agricultural techniques for better yield', color: 'text-teal-600', bg: 'bg-teal-50' },
    { icon: GiSunflower, title: 'Seasonal Fresh', desc: 'Seasonal produce at its peak nutritional value', color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ]

  const stats = [
    { value: '15+', label: 'Years of Farming', icon: GiOakLeaf },
    { value: '500+', label: 'Happy Customers', icon: FiStar },
    { value: '30+', label: 'Crop Varieties', icon: GiWheat },
    { value: '100%', label: 'Organic Certified', icon: GiPlantSeed },
  ]

  return (
    <main className="min-h-screen bg-gray-50">
      <NatureBackground />
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">
        {/* Video Background */}
        <motion.div style={{ y: heroY }} className="absolute inset-0 scale-105">
          {!videoError ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              className="w-full h-full object-cover"
            >
              <source src="/videos/corn.mp4" type="video/mp4" />
              {/* A failed load fires on the last source, not on the video itself */}
              <source src="/videos/coconut.mp4" type="video/mp4" onError={() => setVideoError(true)} />
            </video>
          ) : (
            <Image
              src="/images/farm-hero.jpg"
              alt="Karpe Farm"
              fill
              className="object-cover"
              priority
            />
          )}
          <div className="hero-overlay absolute inset-0" />
        </motion.div>

        {/* Hero Content */}
        <div className="relative z-10 h-full flex items-center pt-28 md:pt-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-300 text-sm font-medium rounded-full mb-6">
                  <GiWheat size={16} />
                  100% Organic & Fresh
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-tight mb-6"
              >
                {titleWords.join(' ')}
                <span className="block text-gradient-green bg-gradient-to-r from-green-300 to-emerald-400 bg-clip-text text-transparent">
                  {titleEnd}
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="text-base sm:text-xl text-gray-200 mb-8 max-w-2xl leading-relaxed"
              >
                {hero.subtitle}
                {hero.description && <span className="block mt-3 text-base">{hero.description}</span>}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="flex flex-wrap gap-4"
              >
                <Link
                  href="/products"
                  className="btn-farm inline-flex items-center gap-2 px-8 py-3.5 bg-green-600 hover:bg-green-500 text-white font-bold rounded-full text-base transition-all shadow-lg shadow-green-900/30 animate-pulse-green"
                >
                  <GiPlantSeed size={20} />
                  Shop Fresh Produce
                  <FiArrowRight />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold rounded-full text-base transition-all border border-white/30"
                >
                  Learn About Us
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 text-xs flex flex-col items-center gap-1"
        >
          <span>Scroll</span>
          <div className="w-0.5 h-8 bg-white/40 rounded-full" />
        </motion.div>
      </section>

      {/* Stats */}
      <section className="relative bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-4"
              >
                <stat.icon className="text-green-500 mx-auto mb-2" size={28} />
                <div className="text-3xl font-extrabold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-nature">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Why Karpe Farm?</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2 mb-4">
              Growing with Nature, <span className="text-green-600">Caring for You</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              We practice sustainable, eco-friendly farming that benefits both you and the environment.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
                className="glass-card p-6 rounded-2xl shadow-card hover:shadow-nature transition-all border border-white/50"
              >
                <div className={`w-14 h-14 ${f.bg} rounded-2xl flex items-center justify-center mb-4 animate-float`}
                  style={{ animationDelay: `${i * 0.3}s` }}>
                  <f.icon className={f.color} size={28} />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4"
          >
            <div>
              <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Fresh Picks</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1">Featured Products</h2>
            </div>
            <Link href="/products" className="inline-flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 transition-colors">
              View All Products <FiArrowRight />
            </Link>
          </motion.div>

          {!loadingProducts && products.length === 0 ? (
            <p className="text-center text-gray-500 py-10">No featured products right now. Please check back soon.</p>
          ) : loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-72 shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isLoggedIn={isLoggedIn}
                  onLearnClick={setLearnProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>


      {/* About Preview */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative pb-6 sm:pb-10"
            >
              {/* Main photo - mosambi orchard */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl" style={{ height: '340px' }}>
                <img src="/photos/m1.jpeg" alt="Mosambi Orchard" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow">
                  <p className="text-green-700 font-bold text-sm">Mosambi Orchard</p>
                  <p className="text-gray-500 text-xs">Planted 2022 · Photo 2024</p>
                </div>
              </div>
              {/* Coconut planting overlay — right-aligned, safe on mobile */}
              <div className="absolute bottom-0 right-0 sm:-bottom-5 sm:-right-4 w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-4 border-white shadow-xl">
                <img src="/photos/coco-1.jpeg" alt="Coconut Plantation 2022" className="w-full h-full object-cover" />
              </div>
              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute bottom-0 left-2 sm:-bottom-4 sm:-left-3 w-16 h-16 sm:w-20 sm:h-20 bg-green-600 rounded-full flex flex-col items-center justify-center shadow-lg border-4 border-white"
              >
                <GiWheat className="text-white" size={18} />
                <span className="text-white text-[9px] sm:text-[10px] font-bold mt-0.5">Since 1999</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Our Story</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2 mb-6">
                A Legacy of <span className="text-green-600">Organic Farming</span>
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Karpe Farm Agriculture has been nurturing the land in Kamalpur, Shrirampur, Maharashtra since 1999.
                Founded by Vinayak Vishwanath Karpe, our farm grows the finest vegetables, fruits, and organic produce
                on fertile farmland.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Located in the heart of Kamalpur on Malwadgoan Road, our farm blends traditional farming wisdom with
                modern agricultural techniques to bring you produce that is not just fresh, but alive with
                nutrients and flavor.
              </p>
              <div className="space-y-3 mb-8">
                {['Certified organic farming practices', 'Direct farm-to-consumer model', 'Zero harmful pesticides or chemicals', 'Water-efficient irrigation systems'].map((point) => (
                  <div key={point} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <FiCheck className="text-green-600" size={12} />
                    </div>
                    <span className="text-gray-700 text-sm">{point}</span>
                  </div>
                ))}
              </div>
              <Link href="/about" className="btn-farm inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-full transition-all shadow-sm">
                Learn Our Story <FiArrowRight />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-green-800 via-green-700 to-green-900 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 pointer-events-none">
          {['🌾', '🌿', '🍃', '🌱', '🌻', '🍀'].map((e, i) => (
            <span
              key={i}
              className="absolute text-3xl opacity-10 select-none"
              style={{ left: `${i * 17}%`, top: `${20 + (i % 3) * 25}%` }}
            >
              {e}
            </span>
          ))}
        </div>

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <GiSunflower className="text-yellow-400 mx-auto mb-6 animate-spin-slow" size={48} />
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-4">
              Ready to Eat <span className="text-green-300">Healthy?</span>
            </h2>
            <p className="text-green-200 text-lg mb-8 max-w-xl mx-auto">
              Register now and get access to fresh organic produce delivered straight from our farm.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/auth/register" className="btn-farm px-8 py-3.5 bg-white text-green-700 font-bold rounded-full hover:bg-green-50 transition-all shadow-lg">
                Register Now — It's Free
              </Link>
              <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-white/50 text-white font-semibold rounded-full hover:bg-white/10 transition-all">
                <FiPhone size={18} />
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />

      {/* Buy Modal */}
      {learnProduct && (
        <BuyModal
          product={learnProduct}
          onClose={() => setLearnProduct(null)}
          onSuccess={() => setLearnProduct(null)}
        />
      )}
    </main>
  )
}
