"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { X, Upload, AlertCircle, CheckCircle2, Loader2, Camera } from "lucide-react"
import { submitCommunityVehicle } from "@/actions/vehicles"

interface CommunityUploadModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

const SUSPENSION_OPTIONS = [
  "Coilovers",
  "Neumática",
  "Static",
  "Stock",
  "No aplica",
]

export function CommunityUploadModal({
  isOpen,
  onClose,
  onSuccess,
}: CommunityUploadModalProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [brand, setBrand] = useState("")
  const [model, setModel] = useState("")
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [suspension, setSuspension] = useState("Coilovers")
  const [instagram, setInstagram] = useState("")
  const [description, setDescription] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).slice(0, 4)
    if (selected.length === 0) return

    setFiles(selected)
    setErrorMsg(null)
    const urls = selected.map((file) => URL.createObjectURL(file))
    setPreviews(urls)
  }

  const removeFile = (index: number) => {
    const nextFiles = files.filter((_, i) => i !== index)
    const nextPreviews = previews.filter((_, i) => i !== index)
    setFiles(nextFiles)
    setPreviews(nextPreviews)
  }

  const resetForm = () => {
    setBrand("")
    setModel("")
    setYear(String(new Date().getFullYear()))
    setSuspension("Coilovers")
    setInstagram("")
    setDescription("")
    setFiles([])
    setPreviews([])
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!brand.trim() || !model.trim()) {
      setErrorMsg("Ingresa marca y modelo del vehículo.")
      return
    }
    if (files.length === 0) {
      setErrorMsg("Sube al menos 1 fotografía de tu vehículo.")
      return
    }

    setErrorMsg(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("brand", brand.trim())
      formData.append("model", model.trim())
      formData.append("year", year)
      formData.append("suspension", suspension)
      formData.append("instagram", instagram.trim())
      formData.append("description", description.trim())
      files.forEach((file) => formData.append("images", file))

      const res = await submitCommunityVehicle(formData)
      if (res && "error" in res && res.error) {
        setErrorMsg(res.error)
      } else {
        setSuccessMsg("Tu vehículo fue publicado en el Garage de la Comunidad.")
        router.refresh()
        setTimeout(() => {
          resetForm()
          onSuccess?.()
          onClose()
        }, 1200)
      }
    } catch {
      setErrorMsg("Ocurrió un error al subir tu vehículo. Intenta nuevamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="community-upload-title"
            className="relative z-10 w-full sm:max-w-lg max-h-[92svh] overflow-y-auto bg-[#0f0f0f] border border-[#262626] sm:rounded-xl p-5 sm:p-6 text-[#f0f0f0] safe-bottom"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#202020] pb-4 mb-5">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#8a8a8a]">
                  Comunidad Unknown
                </span>
                <h2
                  id="community-upload-title"
                  className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-white mt-0.5"
                >
                  Subir mi Vehículo
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar formulario"
                className="h-11 w-11 flex items-center justify-center border border-[#262626] text-[#8a8a8a] hover:text-white hover:border-white/40 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image picker */}
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3]">
                  Fotografías (máx. 4) *
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full min-h-[92px] border border-dashed border-[#333333] bg-[#141414] hover:border-white/50 transition-colors flex flex-col items-center justify-center gap-2 p-4 text-center"
                >
                  <Camera className="w-5 h-5 text-white" />
                  <span className="font-mono text-xs uppercase tracking-wider text-[#d4d4d4]">
                    {files.length > 0
                      ? `${files.length} foto(s) seleccionada(s) — Cambiar`
                      : "Seleccionar fotos desde tu dispositivo"}
                  </span>
                </button>

                {previews.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {previews.map((src, idx) => (
                      <div key={idx} className="relative aspect-square border border-[#262626] bg-black overflow-hidden">
                        <img src={src} alt={`Vista previa ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          aria-label={`Quitar foto ${idx + 1}`}
                          className="absolute top-1 right-1 h-6 w-6 bg-black/80 text-white flex items-center justify-center text-xs"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="c-brand" className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3] mb-1.5">
                    Marca *
                  </label>
                  <input
                    id="c-brand"
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Ej. Honda"
                    className="w-full min-h-[44px] bg-[#141414] border border-[#262626] px-3 text-sm text-white focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label htmlFor="c-model" className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3] mb-1.5">
                    Modelo *
                  </label>
                  <input
                    id="c-model"
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Ej. Civic EK"
                    className="w-full min-h-[44px] bg-[#141414] border border-[#262626] px-3 text-sm text-white focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="c-year" className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3] mb-1.5">
                    Año
                  </label>
                  <input
                    id="c-year"
                    type="number"
                    min="1950"
                    max={new Date().getFullYear() + 1}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full min-h-[44px] bg-[#141414] border border-[#262626] px-3 text-sm text-white font-mono tabular-nums focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label htmlFor="c-susp" className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3] mb-1.5">
                    Suspensión
                  </label>
                  <select
                    id="c-susp"
                    value={suspension}
                    onChange={(e) => setSuspension(e.target.value)}
                    className="w-full min-h-[44px] bg-[#141414] border border-[#262626] px-3 text-sm text-white focus:outline-none focus:border-white"
                  >
                    {SUSPENSION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="c-ig" className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3] mb-1.5">
                  Instagram (opcional)
                </label>
                <input
                  id="c-ig"
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@tuusuario"
                  className="w-full min-h-[44px] bg-[#141414] border border-[#262626] px-3 text-sm text-white focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label htmlFor="c-desc" className="block font-mono text-xs uppercase tracking-widest text-[#a3a3a3] mb-1.5">
                  Specs / Modificaciones
                </label>
                <textarea
                  id="c-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Llantas, medida de neumáticos, fitment, detalles..."
                  className="w-full bg-[#141414] border border-[#262626] p-3 text-sm text-white focus:outline-none focus:border-white"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 border border-red-500/50 bg-red-500/10 text-red-400 px-3 py-2.5 text-xs font-mono"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="flex items-center gap-2 border border-emerald-500/50 bg-emerald-500/10 text-emerald-400 px-3 py-2.5 text-xs font-mono"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] bg-white text-[#080808] font-mono text-xs font-bold uppercase tracking-widest hover:bg-[#e5e5e5] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Publicando...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Publicar en Comunidad</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
