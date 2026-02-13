'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Filter, Calendar, Car as CarIcon } from 'lucide-react'
import Navbar from '@/components/Navbar'
import APKDownload from '@/components/APKDownload'
import { Toast } from '@/components/Toast'
import { getCars, formatPrice, getBookings } from '@/lib/api'
import { Car, Booking } from '@/types'
import { useLanguage } from '@/contexts/LanguageContext'

export default function CarsPage() {
  const { t, language } = useLanguage()
  const [cars, setCars] = useState<Car[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    search: ''
  })

  // Helper function to translate car name
  const getCarName = (carName: string): string => {
    const translations: Record<string, Record<string, string>> = {
      uz: {
        'Toyota Camry': 'Toyota Camry',
        'Chevrolet Lacetti': 'Chevrolet Lacetti',
        'BMW X5': 'BMW X5',
        'Hyundai Tucson': 'Hyundai Tucson',
        'Kia Rio': 'Kia Rio',
        'Mercedes E-Class': 'Mercedes E-Class',
      },
      en: {
        'Toyota Camry': 'Toyota Camry',
        'Chevrolet Lacetti': 'Chevrolet Lacetti',
        'BMW X5': 'BMW X5',
        'Hyundai Tucson': 'Hyundai Tucson',
        'Kia Rio': 'Kia Rio',
        'Mercedes E-Class': 'Mercedes E-Class',
      },
      ru: {
        'Toyota Camry': 'Toyota Camry',
        'Chevrolet Lacetti': 'Chevrolet Lacetti',
        'BMW X5': 'BMW X5',
        'Hyundai Tucson': 'Hyundai Tucson',
        'Kia Rio': 'Kia Rio',
        'Mercedes E-Class': 'Mercedes E-Class',
      },
      'uz-cyrl': {
        'Toyota Camry': 'Toyota Camry',
        'Chevrolet Lacetti': 'Chevrolet Lacetti',
        'BMW X5': 'BMW X5',
        'Hyundai Tucson': 'Hyundai Tucson',
        'Kia Rio': 'Kia Rio',
        'Mercedes E-Class': 'Mercedes E-Class',
      },
      tr: {
        'Toyota Camry': 'Toyota Camry',
        'Chevrolet Lacetti': 'Chevrolet Lacetti',
        'BMW X5': 'BMW X5',
        'Hyundai Tucson': 'Hyundai Tucson',
        'Kia Rio': 'Kia Rio',
        'Mercedes E-Class': 'Mercedes E-Class',
      },
    }
    return translations[language]?.[carName] || carName
  }

  // Get booked dates for a car
  const getBookedDates = (carId: number): string[] => {
    const bookedDates: string[] = []
    bookings.forEach(booking => {
      if (booking.car_id === carId && (booking.status === 'pending' || booking.status === 'confirmed')) {
        const start = new Date(booking.start_date)
        const end = new Date(booking.end_date)
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          bookedDates.push(d.toISOString().split('T')[0])
        }
      }
    })
    return bookedDates
  }

  const loadCars = useCallback(async () => {
    try {
      const [carsData, bookingsData] = await Promise.all([
        getCars(),
        getBookings()
      ])
      setCars(carsData)
      setBookings(bookingsData.bookings || [])
    } catch (error) {
      console.error('Error loading cars:', error)
      setToast({ message: 'Avtomobillarni yuklashda xatolik', type: 'error' })
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadCars()
  }, [loadCars])

  const filteredCars = useMemo(() => {
    let filtered = cars

    if (filters.category) {
      filtered = filtered.filter(car => car.category === filters.category)
    }

    if (filters.priceRange) {
      switch (filters.priceRange) {
        case 'low':
          filtered = filtered.filter(car => car.price < 150000)
          break
        case 'medium':
          filtered = filtered.filter(car => car.price >= 150000 && car.price < 250000)
          break
        case 'high':
          filtered = filtered.filter(car => car.price >= 250000)
          break
      }
    }

    if (filters.search) {
      filtered = filtered.filter(car =>
        car.name.toLowerCase().includes(filters.search.toLowerCase())
      )
    }

    return filtered
  }, [cars, filters])

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  const categories = useMemo(() => [
    { value: '', label: t('cars.filters.allCategories') },
    { value: 'economy', label: t('cars.filters.economy') },
    { value: 'comfort', label: t('cars.filters.comfort') },
    { value: 'premium', label: t('cars.filters.premium') },
    { value: 'suv', label: t('cars.filters.suv') }
  ], [t])

  const priceRanges = useMemo(() => [
    { value: '', label: t('cars.filters.allPrices') },
    { value: 'low', label: t('cars.filters.cheap') },
    { value: 'medium', label: t('cars.filters.medium') },
    { value: 'high', label: t('cars.filters.expensive') }
  ], [t])

  return (
    <div className="min-h-screen">
      <Navbar />
      <APKDownload />
      
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      
      {/* Page Header */}
      <section className="bg-gradient-primary pt-12 sm:pt-16 md:pt-20 lg:pt-24 pb-6 sm:pb-8 md:pb-10 lg:pb-12">
        <div className="container mx-auto px-3 sm:px-4 md:px-6 text-center">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-3">
              {t('cars.title')}
            </h1>
            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-200">
              {t('cars.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-4 sm:py-5 md:py-6 bg-navy-800 border-b border-navy-700">
        <div className="container mx-auto px-3 sm:px-4 md:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
            <div className="relative">
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="input-field appearance-none pr-8 text-xs sm:text-sm"
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 text-navy-400 pointer-events-none" />
            </div>
            
            <div className="relative">
              <select
                value={filters.priceRange}
                onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                className="input-field appearance-none pr-8 text-xs sm:text-sm"
              >
                {priceRanges.map(range => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
              <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 text-navy-400 pointer-events-none" />
            </div>
            
            <div className="relative sm:col-span-2 lg:col-span-2">
              <input
                type="text"
                placeholder={t('cars.filters.search')}
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input-field pr-10 text-xs sm:text-sm"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 text-navy-400" />
            </div>
          </div>
        </div>
      </section>

      {/* Cars Grid */}
      <section className="py-6 sm:py-8 md:py-10 lg:py-12 bg-navy-900">
        <div className="container mx-auto px-3 sm:px-4 md:px-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-40 sm:h-48 bg-navy-700"></div>
                  <div className="p-4 sm:p-6 space-y-3">
                    <div className="h-4 bg-navy-700 rounded"></div>
                    <div className="h-4 bg-navy-700 rounded w-2/3"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-navy-700 rounded"></div>
                      <div className="h-3 bg-navy-700 rounded"></div>
                      <div className="h-3 bg-navy-700 rounded"></div>
                    </div>
                    <div className="h-10 bg-navy-700 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <CarIcon className="w-12 sm:w-16 h-12 sm:h-16 text-gray-500 mx-auto mb-3 sm:mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold text-gray-300 mb-2">
                {t('cars.notFound')}
              </h3>
              <p className="text-sm sm:text-base text-gray-400">
                {t('cars.changeFilters')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
              {filteredCars.map((car) => (
                <div
                  key={car.id}
                  className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 hover:border-white/40 transition-all duration-300 hover:shadow-2xl hover:shadow-white/10"
                >
                  {/* Image Container */}
                  <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden bg-gradient-to-br from-navy-800 to-navy-900">
                    <Image
                      src={car.image || '/placeholder-car.svg'}
                      alt={car.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    
                    {/* Category Badge */}
                    <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-10">
                      <span className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-sm text-navy-900 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg">
                        <span className="w-2 h-2 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full"></span>
                        {car.category === 'economy' && t('cars.categories.economy')}
                        {car.category === 'comfort' && t('cars.categories.comfort')}
                        {car.category === 'premium' && t('cars.categories.premium')}
                        {car.category === 'suv' && t('cars.categories.suv')}
                      </span>
                    </div>

                    {/* Quantity Badge */}
                    <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10">
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg">
                        <span className="text-base sm:text-lg">🚗</span>
                        {car.quantity} ta
                      </span>
                    </div>

                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-transparent to-transparent opacity-60"></div>
                  </div>

                  {/* Content Container */}
                  <div className="p-4 sm:p-5 md:p-6 space-y-3 sm:space-y-4">
                    {/* Title and Price */}
                    <div>
                      <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-1 sm:mb-2 line-clamp-2">
                        {getCarName(car.name)}
                      </h3>
                      <p className="text-2xl sm:text-3xl md:text-4xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                        {formatPrice(car.price)}{t('home.popular.perDay')}
                      </p>
                    </div>

                    {/* Specifications Grid */}
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 py-3 sm:py-4 border-y border-white/10">
                      {/* AC */}
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${car.has_ac ? 'bg-green-400' : 'bg-red-400'}`}></div>
                        <span className="text-xs sm:text-sm text-gray-300">
                          {car.has_ac ? '✓ Tanirofkali' : '✗ Tanirofkasiz'}
                        </span>
                      </div>

                      {/* Seats */}
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span className="text-xs sm:text-sm text-gray-300">
                          👥 {car.seats} o'rin
                        </span>
                      </div>

                      {/* Year */}
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                        <span className="text-xs sm:text-sm text-gray-300">
                          📅 {car.year}
                        </span>
                      </div>

                      {/* Fuel */}
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                        <span className="text-xs sm:text-sm text-gray-300">
                          ⛽ {car.fuel}
                        </span>
                      </div>

                      {/* Transmission */}
                      <div className="flex items-center gap-2 col-span-2">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                        <span className="text-xs sm:text-sm text-gray-300">
                          ⚙️ {car.transmission}
                        </span>
                      </div>

                      {/* Fuel Consumption */}
                      {car.fuel_consumption > 0 && (
                        <div className="flex items-center gap-2 col-span-2">
                          <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                          <span className="text-xs sm:text-sm text-gray-300">
                            🔋 100 kmga: {car.fuel_consumption} L
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Booked Dates Info */}
                    {getBookedDates(car.id).length > 0 && (
                      <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/40 rounded-lg sm:rounded-xl p-2.5 sm:p-3">
                        <p className="text-xs sm:text-sm font-bold text-red-300 mb-1.5 sm:mb-2 flex items-center gap-1.5">
                          <span className="text-base">📅</span>
                          Qaysi kungacha band:
                        </p>
                        <p className="text-xs sm:text-sm text-red-200 font-semibold">
                          {new Date(getBookedDates(car.id)[getBookedDates(car.id).length - 1]).toLocaleDateString('uz-UZ', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        <p className="text-xs text-red-300/70 mt-1">
                          ({getBookedDates(car.id).length} kun band)
                        </p>
                      </div>
                    )}

                    {/* Book Button */}
                    <Link 
                      href={`/booking?car=${car.id}`}
                      className="btn-primary w-full text-center inline-flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base font-bold py-2.5 sm:py-3 md:py-4 rounded-lg sm:rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-white/20 active:scale-95"
                    >
                      <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                      {t('home.popular.book')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
