'use client'

import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import APKDownload from '@/components/APKDownload'
import { useLanguage } from '@/contexts/LanguageContext'

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen">
      <Navbar />
      <APKDownload />
      
      {/* Hero Section */}
      <section className="relative w-full min-h-screen sm:min-h-[120vh] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 w-full h-full"
          style={{
            backgroundImage: 'url(/bosh%20sahifa.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed'
          }}
        />
        
        {/* Dark overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70 sm:bg-gradient-to-r sm:from-black/70 sm:via-black/50 sm:to-black/70"></div>
        
        {/* Content */}
        <div className="container mx-auto px-3 sm:px-4 md:px-6 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 lg:gap-12 items-center min-h-screen sm:min-h-[120vh]">
            <div className="text-white py-6 sm:py-10 md:py-14 lg:py-20 flex flex-col justify-center">
              <div className="mb-4 sm:mb-5 md:mb-6">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-5 md:mb-6">
                  <span className="text-xs sm:text-sm md:text-base font-semibold text-white">✨ Eng yaxshi takliflar</span>
                </div>
              </div>
              
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-3 sm:mb-4 md:mb-6 leading-tight drop-shadow-lg">
                {t('home.hero.title')}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-white">{t('home.hero.titleHighlight')}</span>
              </h1>
              
              <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl mb-6 sm:mb-7 md:mb-8 text-gray-100 drop-shadow max-w-lg leading-relaxed">
                {t('home.hero.subtitle')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 md:gap-4">
                <Link href="/cars" className="btn-primary text-xs sm:text-sm md:text-base px-4 sm:px-5 md:px-6 lg:px-8 py-2.5 sm:py-3 md:py-3.5 lg:py-4 inline-flex items-center justify-center gap-2 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 rounded-lg font-semibold">
                  {t('home.hero.viewCars')}
                </Link>
                <Link href="/about" className="border-2 border-white text-white hover:bg-white hover:text-black font-semibold py-2.5 sm:py-3 md:py-3.5 lg:py-4 px-4 sm:px-5 md:px-6 lg:px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl text-xs sm:text-sm md:text-base transform hover:scale-105 backdrop-blur-sm bg-white/5 hover:bg-white">
                  {t('home.hero.aboutUs')}
                </Link>
              </div>
              
              {/* Stats Row */}
              <div className="mt-6 sm:mt-8 md:mt-10 lg:mt-12 grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 lg:gap-6">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-2.5 sm:p-3 md:p-4">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">150+</div>
                  <div className="text-xs sm:text-sm text-gray-300">Avtomobillar</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-2.5 sm:p-3 md:p-4">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">60K+</div>
                  <div className="text-xs sm:text-sm text-gray-300">Mijozlar</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-2.5 sm:p-3 md:p-4">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">24/7</div>
                  <div className="text-xs sm:text-sm text-gray-300">Xizmat</div>
                </div>
              </div>
            </div>
            
            <div className="relative hidden lg:flex items-center justify-center">
              {/* Dekorativ element o'rniga bo'sh joy */}
            </div>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-6 sm:bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          <div className="flex flex-col items-center gap-2 animate-bounce">
            <span className="text-xs sm:text-sm text-white/60">Pastga scroll qiling</span>
            <div className="w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center p-2">
              <div className="w-1 h-2 bg-white/60 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Catalog Section */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-b from-navy-900 to-navy-800 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full mix-blend-multiply filter blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-white rounded-full mix-blend-multiply filter blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-3 sm:px-4 md:px-6 relative z-10">
          <div className="text-center mb-8 sm:mb-10 md:mb-14 lg:mb-16">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-5 md:mb-6">
              <span className="text-xs sm:text-sm md:text-base font-semibold text-white">🚗 Kategoriyalar</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 text-white">
              O'zingizga mos avtomobil toping
            </h2>
            <p className="text-gray-300 text-xs sm:text-sm md:text-base lg:text-lg max-w-2xl mx-auto">
              Har bir kategoriyada eng yaxshi takliflar va qulay narxlar
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
            {[
              { id: 'economy', name: 'Byudjetillar', desc: 'Arzon va tejamkor', icon: '💰', image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=600&h=400&fit=crop' },
              { id: 'comfort', name: 'Komfortli', desc: 'Qulay va zamonaviy', icon: '🛋️', image: 'https://images.unsplash.com/photo-1605559424843-9e4c3ca4b7f1?w=600&h=400&fit=crop' },
              { id: 'premium', name: 'Premiumlar', desc: 'Hashamatli va eksklyuziv', icon: '👑', image: 'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=600&h=400&fit=crop' },
              { id: 'suv', name: 'Krossoverlar', desc: 'Kuchli va koʻp joyli', icon: '🏔️', image: 'https://images.unsplash.com/photo-1606611013016-969c19d14311?w=600&h=400&fit=crop' }
            ].map((category) => (
              <Link
                key={category.id}
                href={`/cars?category=${category.id}`}
                className="group"
              >
                <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent group-hover:from-black/90 transition-all duration-300"></div>
                  
                  {/* Icon */}
                  <div className="absolute top-4 right-4 text-3xl sm:text-4xl opacity-80 group-hover:opacity-100 transition-opacity">
                    {category.icon}
                  </div>
                  
                  {/* Content */}
                  <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5 md:p-6">
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-1 sm:mb-2 group-hover:translate-y-0 transition-transform">
                      {category.name}
                    </h3>
                    <p className="text-gray-200 text-xs sm:text-sm mb-3 sm:mb-4 opacity-90 group-hover:opacity-100 transition-opacity">
                      {category.desc}
                    </p>
                    <div className="inline-flex items-center gap-2 text-white text-xs sm:text-sm font-semibold group-hover:gap-3 transition-all w-fit bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 group-hover:bg-white/20 group-hover:border-white/40">
                      Batafsil ko'rish
                      <span className="text-base sm:text-lg">→</span>
                    </div>
                  </div>
                  
                  {/* Hover Border */}
                  <div className="absolute inset-0 border-2 border-white/0 group-hover:border-white/30 rounded-2xl transition-all duration-300"></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
