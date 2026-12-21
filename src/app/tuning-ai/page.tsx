"use client"

import { useState, useEffect, useRef } from "react"
import { useAuth, useUser, SignInButton } from "@clerk/nextjs"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, Sparkles, AlertCircle, Compass, RotateCcw, Wrench, ArrowRight, Download, Share2, Loader2, Key, Trash2 } from "lucide-react"
import { generateTunedImage } from "@/actions/tuning-ai"

const TUNING_STYLES = [
  {
    id: "stance",
    name: "Estilo Stance",
    description: "Camber negativo extremo (ruedas inclinadas), suspensión al ras del suelo y llantas de plato profundo.",
    tag: "SLAMMED",
    icon: "📐",
    bgClass: "from-amber-500/20 via-zinc-900/50 to-transparent border-amber-500/30",
    glowClass: "shadow-amber-500/10",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30"
  },
  {
    id: "racing-drag",
    name: "Racing Drag",
    description: "Neumáticos traseros gigantes de carrera, delanteros delgados, toma de aire masiva en capó y alerón dragster.",
    tag: "TRACK READY",
    icon: "🏁",
    bgClass: "from-red-500/20 via-zinc-900/50 to-transparent border-red-500/30",
    glowClass: "shadow-red-500/10",
    badgeColor: "bg-red-500/15 text-red-400 border-red-500/30"
  },
  {
    id: "offroad",
    name: "Estilo Offroad",
    description: "Suspensión súper elevada, neumáticos de barro con tacos gigantes, snorkel, parachoques de acero y focos LED.",
    tag: "EXPLORE",
    icon: "🏔️",
    bgClass: "from-emerald-500/20 via-zinc-900/50 to-transparent border-emerald-500/30",
    glowClass: "shadow-emerald-500/10",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
  },
  {
    id: "brazil",
    name: "Estilo Brasileño",
    description: "Suspensión neumática ultra baja, llantas cromadas gigantes y maleta abierta exhibiendo pared de parlantes.",
    tag: "BAGGED & AUDIO",
    icon: "🔊",
    bgClass: "from-indigo-500/20 via-zinc-900/50 to-transparent border-indigo-500/30",
    glowClass: "shadow-indigo-500/10",
    badgeColor: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30"
  }
]

const compressImage = (base64Str: string, maxW = 800, maxH = 800): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image()
    img.src = base64Str
    img.onload = () => {
      const canvas = document.createElement("canvas")
      let width = img.width
      let height = img.height

      if (width > height) {
        if (width > maxW) {
          height = Math.round((height * maxW) / width)
          width = maxW
        }
      } else {
        if (height > maxH) {
          width = Math.round((width * maxH) / height)
          height = maxH
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        resolve(base64Str)
        return
      }

      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL("image/jpeg", 0.7))
    }
    img.onerror = () => {
      resolve(base64Str)
    }
  })
}

export default function TuningAiPage() {
  const { isLoaded, userId } = useAuth()
  const { user } = useUser()
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState("Escaneando líneas del auto...")
  const [cooldownSeconds, setCooldownSeconds] = useState(0)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  // History gallery states
  const [history, setHistory] = useState<any[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)

  const email = user?.primaryEmailAddress?.emailAddress
  const userRole = user?.publicMetadata?.role as string | undefined
  const isAdmin = email === "luciano.raw04@gmail.com" || userRole === "admin"
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Countdown timer for cooldowns
  useEffect(() => {
    if (cooldownSeconds <= 0) return
    const timer = setInterval(() => {
      setCooldownSeconds(prev => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldownSeconds])

  const loadHistory = async () => {
    try {
      const { getTunedImages } = await import("@/actions/tuning-ai")
      const imgs = await getTunedImages()
      setHistory(imgs)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoadingHistory(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  // Cycle loading messages during generation
  useEffect(() => {
    if (!isGenerating) return
    const messages = [
      "Escaneando carrocería del auto...",
      "Identificando color y marca...",
      "Diseñando kit de carrocería...",
      "Ajustando suspensión y altura...",
      "Configurando llantas y offset...",
      "Renderizando escena tuning...",
      "Pulido de pintura final..."
    ]
    let idx = 0
    const msgInterval = setInterval(() => {
      idx = (idx + 1) % messages.length
      setLoadingMessage(messages[idx])
    }, 2800)
    return () => clearInterval(msgInterval)
  }, [isGenerating])

  const handleFile = (file: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Por favor sube solo archivos de imagen.")
      return
    }
    setErrorMsg(null)
    const reader = new FileReader()
    reader.onload = () => {
      setSelectedImage(reader.result as string)
      setResultImage(null)
    }
    reader.readAsDataURL(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleGenerate = async () => {
    if (!selectedImage || !selectedStyle || isGenerating || cooldownSeconds > 0) return
    
    setIsGenerating(true)
    setGenerationProgress(0)
    setErrorMsg(null)
    setLoadingMessage("Escaneando líneas del auto...")

    // Start simulated progress
    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) return prev
        const step = prev < 40 ? 6 : prev < 75 ? 3 : 1
        return prev + step
      })
    }, 350)

    try {
      const compressed = await compressImage(selectedImage)
      const res = await generateTunedImage(compressed, selectedStyle)
      
      if (res && "error" in res && res.error) {
        clearInterval(progressInterval)
        const match = res.error.match(/(\d+)\s+segundos/)
        if (match) {
          setCooldownSeconds(parseInt(match[1], 10))
        }
        setErrorMsg(res.error)
      } else if (res && "imageUrl" in res && res.imageUrl) {
        clearInterval(progressInterval)
        setGenerationProgress(100)
        // Allow progress bar to display 100% briefly
        setTimeout(() => {
          setResultImage(res.imageUrl)
          setCooldownSeconds(120)
          loadHistory() // Refresh history!
        }, 400)
      } else {
        clearInterval(progressInterval)
        setErrorMsg("No se recibió respuesta de la IA. Intenta nuevamente.")
      }
    } catch (err: any) {
      clearInterval(progressInterval)
      setErrorMsg(err.message || "Error al generar la imagen.")
    } finally {
      clearInterval(progressInterval)
      setIsGenerating(false)
    }
  }

  const resetForm = () => {
    setSelectedImage(null)
    setSelectedStyle(null)
    setResultImage(null)
    setErrorMsg(null)
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-zinc-950 text-foreground flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">Verificando sesión...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-foreground py-12 px-4 md:px-6 max-w-6xl mx-auto space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-bold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Beta
        </div>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-3 uppercase italic text-foreground flex items-center gap-3">
          Tuning <span className="text-primary">IA</span>
        </h1>
        <p className="text-muted-foreground text-xs md:text-sm">
          Sube la foto de tu vehículo y visualízalo instantáneamente bajo las corrientes de modificación automotriz más icónicas.
        </p>
      </div>

      {/* Guest state */}
      {!userId ? (
        <div className="rounded-2xl border border-border/80 bg-zinc-900/30 backdrop-blur-md p-8 text-center max-w-md mx-auto space-y-6 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary animate-pulse">
            <Key className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold">Inicia Sesión para Continuar</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Para evitar la saturación del servidor y regular los tiempos de espera de generación, esta herramienta es de uso exclusivo para miembros registrados.
            </p>
          </div>
          <SignInButton mode="modal">
            <button className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-bold rounded-lg transition-colors text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer">
              Iniciar Sesión / Registrarse
            </button>
          </SignInButton>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-8 items-start">
          {/* Main workspace */}
          <div className="md:col-span-8 space-y-6">
            
            {/* Step 1: Upload Panel */}
            <div className="rounded-xl border border-border/60 bg-zinc-900/20 p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                <span className="w-1.5 h-5 bg-primary rounded-full" />
                1. Sube la foto de tu auto
              </h2>

              {!selectedImage ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${
                    isDragging
                      ? "border-primary bg-primary/5 scale-[1.01]"
                      : "border-border bg-zinc-950/20 hover:bg-zinc-900/30 hover:border-zinc-800"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                    <Upload className={`w-9 h-9 mb-3 transition-transform ${isDragging ? "text-primary -translate-y-1 scale-110" : "text-muted-foreground/60"}`} />
                    <p className="text-sm font-bold text-foreground">Sube o arrastra tu foto aquí</p>
                    <p className="text-[11px] text-muted-foreground mt-1">Soporta PNG, JPG o WEBP (Recomendado plano de 3/4 o perfil)</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                  />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-border/80 bg-zinc-950 max-h-[300px] flex items-center justify-center shadow-inner">
                  <img src={selectedImage} alt="Auto original" className="max-h-[300px] w-auto object-contain" />
                  <button
                    type="button"
                    onClick={resetForm}
                    className="absolute top-3 right-3 bg-black/75 hover:bg-black/95 text-white p-2 rounded-full shadow-md transition-all active:scale-95"
                    title="Subir otra foto"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Style Selector */}
            <div className="rounded-xl border border-border/60 bg-zinc-900/20 p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                <span className="w-1.5 h-5 bg-primary rounded-full" />
                2. Selecciona un Estilo de Tuning
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                {TUNING_STYLES.map((style) => {
                  const isSelected = selectedStyle === style.id
                  return (
                    <div
                      key={style.id}
                      onClick={() => !isGenerating && setSelectedStyle(style.id)}
                      className={`group relative rounded-xl border p-4 bg-gradient-to-br transition-all duration-300 cursor-pointer flex flex-col justify-between h-40 ${style.bgClass} ${
                        isSelected 
                          ? `ring-2 ring-primary border-primary/50 ${style.glowClass} scale-[1.02]`
                          : "border-border hover:border-zinc-800 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-2xl">{style.icon}</span>
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${style.badgeColor}`}>
                          {style.tag}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1">
                        <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                          {style.name}
                        </h3>
                        <p className="text-[11px] text-muted-foreground leading-normal">
                          {style.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

          </div>

          {/* Sidebar / Generator Control */}
          <div className="md:col-span-4 space-y-6">
            <div className="rounded-xl border border-border/60 bg-zinc-900/20 p-5 space-y-5 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                <Compass className="w-4 h-4 text-primary" />
                Panel de Control
              </h2>

              {errorMsg && (
                <div className="p-3.5 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400 text-xs flex gap-2.5 items-start">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGenerate}
                disabled={!selectedImage || !selectedStyle || isGenerating || cooldownSeconds > 0}
                className="w-full h-12 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/95 transition-all disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg disabled:cursor-not-allowed cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Transformando...
                  </>
                ) : cooldownSeconds > 0 ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Espera {cooldownSeconds}s...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Renderizar Auto
                  </>
                )}
              </button>

              <div className="space-y-2 border-t border-border/40 pt-4 text-[11px] text-muted-foreground leading-relaxed">
                <p className="flex gap-2">
                  <span>⚙️</span>
                  <span><strong>Análisis de Imagen:</strong> La IA leerá la marca y color de tu foto para mantener la coherencia.</span>
                </p>
                <p className="flex gap-2">
                  <span>⏱️</span>
                  <span><strong>Cooldown de 2 minutos:</strong> Restringido a una generación por ciclo para evitar saturar el modelo.</span>
                </p>
              </div>
            </div>

            {/* Live Result View */}
            <AnimatePresence>
              {(isGenerating || resultImage) && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="rounded-xl border border-primary/20 bg-zinc-900/30 p-5 space-y-4 shadow-xl"
                >
                  <h3 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Resultado Tuning IA
                  </h3>

                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center space-y-6 px-2">
                      <div className="relative flex items-center justify-center w-16 h-16">
                        <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
                        <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                        <Wrench className="w-6 h-6 text-primary animate-pulse" />
                      </div>
                      
                      <div className="space-y-3 w-full">
                        <p className="text-xs text-muted-foreground animate-pulse font-medium min-h-[1.5rem]">
                          {loadingMessage}
                        </p>
                        
                        {/* Premium Simulated Progress Bar */}
                        <div className="w-full bg-zinc-950 border border-border/40 rounded-full h-3 overflow-hidden p-0.5 shadow-inner">
                          <div 
                            className="bg-gradient-to-r from-primary to-amber-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_#f59e0b]" 
                            style={{ width: `${generationProgress}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center w-full text-[10px] text-muted-foreground/80 font-mono tracking-wider px-1">
                          <span>PROCESANDO VEHÍCULO</span>
                          <span className="text-primary font-black">{generationProgress}%</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    resultImage && (
                      <div className="space-y-4">
                        <div className="relative rounded-lg overflow-hidden border border-border bg-black shadow-inner">
                          <img src={resultImage} alt="Resultado IA" className="w-full h-auto object-contain" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <a
                            href={resultImage}
                            download="tuning-ia.jpg"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-10 bg-secondary hover:bg-secondary/80 text-foreground font-semibold rounded-lg text-xs flex items-center justify-center gap-2 border border-border transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            Descargar
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(resultImage)
                              setCopied(true)
                              setTimeout(() => setCopied(false), 2000)
                            }}
                            className="h-10 bg-secondary hover:bg-secondary/80 text-foreground font-semibold rounded-lg text-xs flex items-center justify-center gap-2 border border-border transition-colors cursor-pointer"
                          >
                            {copied ? (
                              <span className="text-emerald-400 font-bold">¡Copiado!</span>
                            ) : (
                              <>
                                <Share2 className="w-4 h-4" />
                                Compartir
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Community Gallery / History */}
      <div className="border-t border-border/40 pt-12 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-black uppercase italic tracking-tight text-foreground flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              Historial de la Comunidad
            </h2>
            <p className="text-xs text-muted-foreground">
              Renders creados recientemente por miembros de Unknown Community.
            </p>
          </div>
        </div>

        {isLoadingHistory ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-border/60 rounded-xl bg-zinc-900/10">
            <p className="text-xs text-muted-foreground">No hay creaciones recientes. ¡Sé el primero en renderizar!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {history.map((item) => (
              <div 
                key={item.id} 
                className="group relative rounded-xl overflow-hidden border border-border/60 bg-zinc-950 flex flex-col justify-between shadow-md hover:border-zinc-800 transition-all hover:scale-[1.01]"
              >
                {/* Image display */}
                <div className="relative aspect-square w-full bg-zinc-900 overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.style} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 space-y-2">
                    <p className="text-[10px] text-zinc-300 line-clamp-3 leading-normal font-mono">
                      {item.prompt}
                    </p>
                  </div>
                </div>

                {/* Footer details of the creation */}
                <div className="p-3 bg-zinc-900/40 border-t border-border/40 flex justify-between items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-foreground capitalize truncate">
                      {item.style === "brazil" ? "Estilo Brasileño" : item.style === "racing-drag" ? "Racing Drag" : item.style === "stance" ? "Estilo Stance" : "Estilo Offroad"}
                    </p>
                    <p className="text-[9px] text-muted-foreground truncate">
                      Por: {item.userEmail ? item.userEmail.split("@")[0] : "Miembro"}
                    </p>
                  </div>

                  {/* Action buttons (Download & Admin delete) */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={item.imageUrl}
                      download="tuning-ia.jpg"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-border/60 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      title="Ver/Descargar"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm("¿Estás seguro de que deseas eliminar esta imagen del historial público?")) {
                            try {
                              const { deleteTunedImage } = await import("@/actions/tuning-ai")
                              const res = await deleteTunedImage(item.id)
                              if (res && "error" in res && res.error) {
                                alert(res.error)
                              } else {
                                loadHistory()
                              }
                            } catch (e) {
                              alert("Error al eliminar la imagen.")
                            }
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/50 border border-red-900/30 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                        title="Eliminar como Admin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
