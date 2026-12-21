"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search, ArrowRight } from "lucide-react"

export function SearchBar() {
  const [query, setQuery] = useState("")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <form onSubmit={handleSearch} className="w-full max-w-xl mx-auto">
      <div className="relative flex items-center w-full min-h-[48px] border border-border bg-card/90 transition-colors focus-within:border-foreground">
        <div className="grid place-items-center h-12 w-12 shrink-0 text-muted-foreground">
          <Search className="h-4 w-4" aria-hidden="true" />
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar drops, stickers, poleras..."
          aria-label="Buscar productos"
          className="h-12 w-full outline-none bg-transparent text-sm sm:text-base pr-2 text-foreground placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!query.trim()}
          aria-label="Ejecutar búsqueda"
          className="h-12 px-4 sm:px-6 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shrink-0"
        >
          <span className="hidden sm:inline">Buscar</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  )
}
