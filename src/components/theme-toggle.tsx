"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { motion, AnimatePresence } from "framer-motion"

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => setMounted(true), [])

  if (!mounted) {
    return <div className="w-11 h-11" aria-hidden="true" />
  }

  const toggleTheme = () => {
    const currentIsDark = document.documentElement.classList.contains("dark")
    setTheme(currentIsDark ? "light" : "dark")
  }

  const isDark =
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dark") || theme === "dark"
      : theme === "dark"

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative h-11 w-11 border border-border bg-secondary/50 text-foreground hover:bg-secondary outline-none overflow-hidden transition-colors flex items-center justify-center"
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isDark ? "dark" : "light"}
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 16, opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-center"
        >
          {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </motion.div>
      </AnimatePresence>
    </button>
  )
}
