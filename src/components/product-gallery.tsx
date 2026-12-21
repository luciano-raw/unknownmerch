"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"

export function ProductGallery({
  images,
  productName = "Producto Unknown Club",
  imageFit = "contain",
  alignments = [],
}: {
  images: string[]
  productName?: string
  imageFit?: string
  alignments?: any[]
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [position, setPosition] = useState({ x: 50, y: 50 })
  const [isZooming, setIsZooming] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const safeImages = images && images.length > 0 ? images : ["/placeholder.png"]

  const goPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1))
  }

  const goNext = () => {
    setCurrentIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1))
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    setPosition({ x, y })
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || safeImages.length <= 1) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext()
      else goPrev()
    }
    touchStartX.current = null
  }

  const align = alignments && alignments[currentIndex]
  const objectPosition = align ? `${align.x}% ${align.y}%` : "center"
  const baseScale = align?.zoom ? align.zoom / 100 : 1

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Main Image Frame */}
      <div
        className={`relative aspect-square w-full bg-[#121212] border border-border overflow-hidden select-none ${
          isZooming ? "md:cursor-zoom-in" : "md:cursor-crosshair"
        }`}
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentIndex}
            src={safeImages[currentIndex]}
            alt={`${productName} - imagen ${currentIndex + 1}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              scale: isZooming ? baseScale * 1.75 : baseScale,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full h-full ${
              imageFit === "cover" ? "object-cover" : "object-contain p-4"
            }`}
            style={{
              objectPosition,
              transformOrigin: isZooming ? `${position.x}% ${position.y}%` : "center center",
            }}
          />
        </AnimatePresence>

        {/* Subtle Watermark */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10 opacity-[0.04]"
          style={{
            backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" transform="rotate(-25)"><text x="0" y="150" font-family="sans-serif" font-size="24" fill="white" font-weight="900">UNKNOWN CLUB</text></svg>')`,
            backgroundRepeat: "repeat",
          }}
        />

        {/* Swipe / Arrow Controls for multi-image */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Imagen anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 flex items-center justify-center bg-background/85 border border-border text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente imagen"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 flex items-center justify-center bg-background/85 border border-border text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-background/80 border border-border px-2.5 py-1">
              {safeImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Ver imagen ${idx + 1}`}
                  className={`h-2 transition-all ${
                    idx === currentIndex ? "w-5 bg-foreground" : "w-2 bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((image, index) => {
            const thumbAlign = alignments && alignments[index]
            const thumbObjPos = thumbAlign ? `${thumbAlign.x}% ${thumbAlign.y}%` : "center"
            return (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`Seleccionar vista ${index + 1}`}
                className={`relative w-20 h-20 shrink-0 border transition-colors bg-[#121212] overflow-hidden ${
                  index === currentIndex
                    ? "border-foreground opacity-100"
                    : "border-border opacity-55 hover:opacity-100"
                }`}
              >
                <img
                  src={image}
                  alt={`${productName} miniatura ${index + 1}`}
                  className={`w-full h-full ${
                    imageFit === "cover" ? "object-cover" : "object-contain p-1"
                  }`}
                  style={{ objectPosition: thumbObjPos }}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
