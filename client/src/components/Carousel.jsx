
import { useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

const images = [
  '/synergize-overview-1.png',
  '/synergize-overview-2.png',
  '/synergize-overview-3.png',
  '/synergize-overview-4.png',
]

export default function Carousel() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      (prev - 1 + images.length) % images.length
    )
  }

  // Automatic sliding
  useEffect(() => {
    const interval = setInterval(nextSlide, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="mx-auto h-fit py-20">
      <div className="relative mx-auto w-240 overflow-hidden drop-shadow-xs max-[600px]:w-full">

        {/* Carousel */}
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {images.map((image, index) => (
            <div
              key={image}
              className="w-full shrink-0 px-2"
            >
              <div className="overflow-hidden rounded-3xl border border-[#d9d9d9]">
                <img
                  src={image}
                  alt={`Synergize overview ${index + 1}`}
                  className="mx-auto w-full object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Previous button */}
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-3 text-gray-800 border border-border shadow-xl transition hover:bg-white"
        >
          <ArrowLeft size={22} />
        </button>

        {/* Next button */}
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-3 text-gray-800 border border-border shadow-xl transition hover:bg-white"
        >
          <ArrowRight size={22} />
        </button>
      </div>

      {/* Indicators */}
      <div className="mt-6 flex justify-center gap-2">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              currentIndex === index
                ? 'w-8 bg-[#314657]'
                : 'w-2 bg-gray-300 hover:bg-gray-400'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
