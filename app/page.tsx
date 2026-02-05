'use client'

import { useState } from 'react'
import { Star, Check, ChevronRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import Image from 'next/image'

const PRODUCTS = [
  { id: 'milk-a1', label: 'Milk (A1)', emoji: '🥛' },
  { id: 'milk-a2', label: 'Milk (A2)', emoji: '🥛' },
  { id: 'milk-buffalo', label: 'Buffalo Milk', emoji: '🐃' },
  { id: 'curd', label: 'Curd', emoji: '🍲' },
  { id: 'ghee', label: 'Ghee', emoji: '🫗' },
  { id: 'lassi', label: 'Lassi', emoji: '🥤' },
  { id: 'paneer', label: 'Paneer', emoji: '🧀' },
  { id: 'pb', label: 'Peanut Butter', emoji: '🥜' },
  { id: 'sweets', label: 'Sweets', emoji: '🍰' },
]

type Step = 'welcome' | 'product' | 'rating' | 'feedback' | 'name' | 'thanks'

interface SelectedProduct {
  id: string
  label: string
  emoji: string
}

export default function Page() {
  const [step, setStep] = useState<Step>('welcome')
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([])
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null)
  const [hoveredRating, setHoveredRating] = useState<Record<string, number>>({})
  const [formData, setFormData] = useState({
    feedback: '',
    name: '',
    productLabel: '',
  })

  const goToStep = (nextStep: Step) => {
    setStep(nextStep)
  }

  const toggleProductSelect = (product: SelectedProduct) => {
    const isSelected = selectedProducts.some((p) => p.id === product.id)
    if (isSelected) {
      setSelectedProducts(selectedProducts.filter((p) => p.id !== product.id))
      const newRatings = { ...ratings }
      delete newRatings[product.id]
      setRatings(newRatings)
    } else {
      setSelectedProducts([...selectedProducts, product])
    }
  }

  const isProductSelected = (productId: string) => {
    return selectedProducts.some((p) => p.id === productId)
  }

  const handleContinueToRating = () => {
    if (selectedProducts.length > 0) {
      goToStep('rating')
    }
  }

  const handleRatingSelect = (productId: string, value: number) => {
    setRatings({ ...ratings, [productId]: value })
  }

  const handleContinueToFeedback = () => {
    const allRated = selectedProducts.every((p) => ratings[p.id])
    if (allRated) {
      goToStep('feedback')
    }
  }

  const handleFeedbackChange = (text: string) => {
    setFormData({ ...formData, feedback: text })
  }

  const handleNameChange = (text: string) => {
    setFormData({ ...formData, name: text })
  }

  const handleSubmit = async () => {
    if (formData.feedback.trim()) {
      try {
        const products = selectedProducts.map((p) => p.id)
        const payload = {
          products,
          ratings,
          review_text: formData.feedback || null,
          name: formData.name || null,
        }
        const { data, error } = await supabase
          .from('reviews')
          .insert(payload)
        if (error) {
          // Log useful, enumerable fields since Error may appear as an empty object in some dev environments
          console.error('Supabase insert error:', {
            message: (error as any)?.message,
            details: (error as any)?.details,
            hint: (error as any)?.hint,
            code: (error as any)?.code,
          })
          console.log('Insert payload sent to Supabase:', payload)
        }
      } catch (e) {
        console.error('Submit handler error:', e)
      } finally {
        // Keep original user flow: always show thank-you after submit
        goToStep('thanks')
      }
    }
  }

  const handleReset = () => {
    setStep('welcome')
    setSelectedProducts([])
    setRatings({})
    setFormData({
      feedback: '',
      name: '',
      productLabel: '',
    })
  }

  const handleProductSelect = (productId: string, productLabel: string) => {
    const product = PRODUCTS.find((p) => p.id === productId)
    if (product) {
      toggleProductSelect(product)
      setFormData({ ...formData, productLabel })
    }
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Step: Welcome */}
        {step === 'welcome' && (
          <div className="animate-in fade-in duration-500">
            <div className="text-center mb-12">
              <div className="w-20 h-20 mx-auto mb-6 bg-secondary rounded-full flex items-center justify-center shadow-lg overflow-hidden">
                <Image src="/logo.jfif" alt="HEPPU logo" width={64} height={64} className="object-cover rounded-full" />
              </div>
              <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">
                We'd love to hear from you
              </h1>
              <p className="text-muted-foreground text-lg text-balance">
                Your thoughts help us make HEPPU even better. This won&apos;t take long!
              </p>
            </div>

            <button
              onClick={() => goToStep('product')}
              className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-full text-lg hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Get started <ChevronRight size={24} />
            </button>

            <p className="text-center text-sm text-muted-foreground mt-8">
              It takes less than 2 minutes 💫
            </p>
          </div>
        )}

        {/* Step: Product Selection */}
        {step === 'product' && (
          <div className="animate-in fade-in duration-500">
            <button
              onClick={() => goToStep('welcome')}
              className="text-muted-foreground mb-6 text-sm font-medium hover:text-foreground transition"
            >
              ← Back
            </button>

            <h2 className="text-3xl font-bold text-foreground mb-2 text-balance">
              What did you try?
            </h2>
            <p className="text-muted-foreground mb-8">
              Select one or more products you&apos;d like to review
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {PRODUCTS.map((product) => {
                const isSelected = isProductSelected(product.id)
                return (
                  <button
                    key={product.id}
                    onClick={() => toggleProductSelect(product)}
                    onMouseEnter={() => setHoveredProductId(product.id)}
                    onMouseLeave={() => setHoveredProductId(null)}
                    className={`p-4 bg-card border-2 rounded-3xl transition-all active:scale-95 text-center ${
                      isSelected
                        ? 'border-primary bg-secondary shadow-md'
                        : hoveredProductId === product.id
                          ? 'border-primary shadow-md'
                          : 'border-border'
                    }`}
                  >
                    <div className="text-3xl mb-2">{product.emoji}</div>
                    <div className="text-sm font-semibold text-foreground text-balance">
                      {product.label}
                    </div>
                    {isSelected && (
                      <div className="mt-2 text-lg">✓</div>
                    )}
                  </button>
                )
              })}
            </div>

            <button
              onClick={handleContinueToRating}
              disabled={selectedProducts.length === 0}
              className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-full text-lg hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Rate {selectedProducts.length > 0 ? `${selectedProducts.length} product${selectedProducts.length !== 1 ? 's' : ''}` : 'products'}
            </button>

            <div className="flex gap-2 mt-8">
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-muted rounded-full flex-1" />
              <div className="h-1 bg-muted rounded-full flex-1" />
              <div className="h-1 bg-muted rounded-full flex-1" />
            </div>
          </div>
        )}

        {/* Step: Rating */}
        {step === 'rating' && (
          <div className="animate-in fade-in duration-500">
            <button
              onClick={() => goToStep('product')}
              className="text-muted-foreground mb-6 text-sm font-medium hover:text-foreground transition"
            >
              ← Back
            </button>

            <h2 className="text-3xl font-bold text-foreground mb-2 text-balance">
              How were they?
            </h2>
            <p className="text-muted-foreground mb-8">
              Rate each product—be honest! 😄
            </p>

            <div className="space-y-8 mb-8">
              {selectedProducts.map((product) => {
                const productRating = ratings[product.id] || 0
                const hovered = hoveredRating[product.id] || 0
                return (
                  <div key={product.id} className="bg-card border-2 border-border rounded-3xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">{product.emoji}</span>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{product.label}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={`${product.id}-${star}`}
                          onClick={() => handleRatingSelect(product.id, star)}
                          onMouseEnter={() =>
                            setHoveredRating({ ...hoveredRating, [product.id]: star })
                          }
                          onMouseLeave={() =>
                            setHoveredRating({ ...hoveredRating, [product.id]: 0 })
                          }
                          className="transition-all hover:scale-110 active:scale-95"
                        >
                          <Star
                            size={40}
                            className={`transition-all cursor-pointer ${
                              star <= (hovered || productRating)
                                ? 'fill-accent text-accent'
                                : 'text-border'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    {productRating > 0 && (
                      <div className="text-center mt-3 animate-in fade-in">
                        <p className="text-sm font-semibold text-accent">
                          {productRating === 5 && 'Love it!'}
                          {productRating === 4 && 'Great!'}
                          {productRating === 3 && 'Okay'}
                          {productRating === 2 && 'Could be better'}
                          {productRating === 1 && 'Not for me'}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <button
              onClick={handleContinueToFeedback}
              disabled={!selectedProducts.every((p) => ratings[p.id])}
              className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-full text-lg hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>

            <div className="flex gap-2 mt-8">
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-muted rounded-full flex-1" />
              <div className="h-1 bg-muted rounded-full flex-1" />
            </div>
          </div>
        )}

        {/* Step: Feedback */}
        {step === 'feedback' && (
          <div className="animate-in fade-in duration-500">
            <button
              onClick={() => goToStep('rating')}
              className="text-muted-foreground mb-6 text-sm font-medium hover:text-foreground transition"
            >
              ← Back
            </button>

            <h2 className="text-3xl font-bold text-foreground mb-2 text-balance">
              Tell us more
            </h2>
            <p className="text-muted-foreground mb-6">
              Any comments about what you tried? What did you love or what could improve?
            </p>

            <textarea
              value={formData.feedback}
              onChange={(e) => handleFeedbackChange(e.target.value)}
              placeholder="We're all ears... 👂"
              rows={5}
              className="w-full px-5 py-4 bg-card border-2 border-border rounded-3xl text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-0 transition resize-none text-base"
            />

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => goToStep('name')}
                disabled={!formData.feedback.trim()}
                className="flex-1 py-4 bg-primary text-primary-foreground font-bold rounded-full hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
              <button
                onClick={() => goToStep('name')}
                className="px-6 py-4 bg-secondary text-foreground font-bold rounded-full hover:shadow-lg transition-all active:scale-95"
              >
                Skip
              </button>
            </div>

            <div className="flex gap-2 mt-8">
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-muted rounded-full flex-1" />
            </div>
          </div>
        )}

        {/* Step: Name */}
        {step === 'name' && (
          <div className="animate-in fade-in duration-500">
            <button
              onClick={() => goToStep('feedback')}
              className="text-muted-foreground mb-6 text-sm font-medium hover:text-foreground transition"
            >
              ← Back
            </button>

            <h2 className="text-3xl font-bold text-foreground mb-2 text-balance">
              Almost done!
            </h2>
            <p className="text-muted-foreground mb-6">
              Can we know your name? (Optional but nice!) 😊
            </p>

            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="What should we call you?"
              className="w-full px-5 py-4 bg-card border-2 border-border rounded-3xl text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-0 transition text-base mb-8"
            />

            <button
              onClick={handleSubmit}
              className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-full text-lg hover:shadow-lg transition-all active:scale-95"
            >
              Share My Review
            </button>

            <div className="flex gap-2 mt-8">
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-primary rounded-full flex-1" />
              <div className="h-1 bg-primary rounded-full flex-1" />
            </div>
          </div>
        )}

        {/* Step: Thank You */}
        {step === 'thanks' && (
          <div className="animate-in fade-in duration-500">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-8 bg-accent rounded-full flex items-center justify-center shadow-xl">
                <Check className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-4xl font-bold text-foreground mb-4 text-balance">
                Thank you so much!
              </h2>
              <p className="text-muted-foreground text-lg text-balance mb-2">
                Your feedback means everything to us.
              </p>
              <p className="text-muted-foreground text-base text-balance mb-12">
                We&apos;re already working to make HEPPU even better! ✨
              </p>

              <button
                onClick={handleReset}
                className="w-full py-4 bg-secondary text-foreground font-bold rounded-full hover:shadow-lg transition-all active:scale-95 text-lg"
              >
                Share Another Review
              </button>

              <p className="text-center text-sm text-muted-foreground mt-8">
                Made with 💚 for HEPPU lovers everywhere
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
