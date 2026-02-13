'use client'

import { useState, useEffect } from 'react'
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react'
import Navbar from '@/components/Navbar'
import APKDownload from '@/components/APKDownload'
import { Toast } from '@/components/Toast'
import { createContactMessage } from '@/lib/api'
import { useLanguage } from '@/contexts/LanguageContext'

interface ContactInfo {
  phone: string
  email: string
  address: string
}

export default function ContactPage() {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    phone: '+998 95 330 11 11',
    email: 'rentacar111sam@gmail.com',
    address: 'Samarqand shahar, Mirzo Ulugbek ko\'chasi, 48-uy'
  })
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [phoneValue, setPhoneValue] = useState<string>('')

  useEffect(() => {
    // Load contact info from API
    const loadContactInfo = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/contact/info')
        const data = await response.json()
        if (data.success) {
          setContactInfo({
            phone: data.phone,
            email: data.email,
            address: data.address
          })
        }
      } catch (error) {
        console.error('Error loading contact info:', error)
      }
    }
    loadContactInfo()
  }, [])

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '') // Faqat raqamlar
    if (value.length <= 9) {
      setPhoneValue(value)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate phone number - must be exactly 9 digits
    if (!phoneValue || phoneValue.length !== 9) {
      setToast({ message: 'Telefon raqam 9 ta raqamdan iborat bo\'lishi kerak', type: 'error' })
      return
    }
    
    setLoading(true)

    try {
      await createContactMessage({
        ...formData,
        phone: '+998' + phoneValue,
        email: 'noemail@rentcar.uz' // Backend uchun default email
      })
      setToast({ message: t('contact.send') + ' muvaffaqiyatli yuborildi', type: 'success' })
      setFormData({
        name: '',
        phone: '',
        subject: '',
        message: ''
      })
      setPhoneValue('')
    } catch (error) {
      console.error('Error sending message:', error)
      setToast({ message: 'Xatolik yuz berdi', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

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
      
      {/* Page Header - Pro Design */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-8 sm:pb-10 md:pb-12 lg:pb-16 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-3 sm:px-4 md:px-6 text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-3 md:mb-4 leading-tight">
              Biz bilan bog'laning
            </h1>
            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-300 max-w-2xl mx-auto">
              {t('contact.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-8 sm:py-10 md:py-12 lg:py-16 bg-navy-900">
        <div className="container mx-auto px-3 sm:px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7 md:gap-8 lg:gap-10">
            {/* Contact Form */}
            <div>
              <div className="card p-4 sm:p-6 md:p-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-white">{t('contact.send')}</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2 text-white">{t('contact.name')}</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field text-sm"
                      placeholder="Ismingizni kiriting"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2 text-white">{t('contact.phone')}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                        <span className="text-white">+998</span>
                      </div>
                      <input
                        type="tel"
                        value={phoneValue}
                        onChange={handlePhoneChange}
                        className="input-field text-sm pl-16"
                        placeholder="XX XXX XX XX"
                        maxLength={9}
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">9 ta raqam kiriting</p>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2 text-white">{t('contact.subject')}</label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="input-field text-sm"
                      placeholder="Mavzu"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2 text-white">{t('contact.message')}</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      className="input-field resize-none text-sm"
                      placeholder="Xabaringizni yozing..."
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <Send className="w-4 h-4" />
                    {loading ? t('contact.sending') : t('contact.send')}
                  </button>
                </form>
              </div>
            </div>

            {/* Contact Info */}
            <div>
              <div className="card p-4 sm:p-6 md:p-8">
                <h2 className="text-lg sm:text-2xl font-bold mb-4 sm:mb-6 text-white">{t('contact.info')}</h2>
                
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1 text-white text-sm sm:text-base">{t('contact.phone')}</h3>
                      <p className="text-gray-300 text-xs sm:text-sm">{contactInfo.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1 text-white text-sm sm:text-base">{t('contact.email')}</h3>
                      <p className="text-gray-300 text-xs sm:text-sm break-all">{contactInfo.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1 text-white text-sm sm:text-base">{t('contact.address')}</h3>
                      <p className="text-gray-300 text-xs sm:text-sm">
                        {contactInfo.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1 text-white text-sm sm:text-base">{t('contact.workingHours')}</h3>
                      <p className="text-gray-300 text-xs sm:text-sm">24/7 Ochiq</p>
                      <p className="text-gray-300 text-xs sm:text-sm">Har kuni, har vaqtda xizmat</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
