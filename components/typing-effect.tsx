"use client"

import { useState, useEffect } from "react"

interface TypingEffectProps {
  text: string
  typingSpeed?: number
  delayAfterTyping?: number
  className?: string
}

export function TypingEffect({ text, typingSpeed = 100, delayAfterTyping = 1000, className = "" }: TypingEffectProps) {
  const [displayText, setDisplayText] = useState("")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(true)

  useEffect(() => {
    if (currentIndex < text.length && isTyping) {
      const timeout = setTimeout(() => {
        setDisplayText((prev) => prev + text[currentIndex])
        setCurrentIndex((prev) => prev + 1)
      }, typingSpeed)

      return () => clearTimeout(timeout)
    } else if (currentIndex >= text.length && isTyping) {
      const timeout = setTimeout(() => {
        setIsTyping(false)
      }, delayAfterTyping)

      return () => clearTimeout(timeout)
    } else if (!isTyping) {
      // Reset after a delay to start over
      const timeout = setTimeout(() => {
        setDisplayText("")
        setCurrentIndex(0)
        setIsTyping(true)
      }, 5000)

      return () => clearTimeout(timeout)
    }
  }, [currentIndex, isTyping, text, typingSpeed, delayAfterTyping])

  return (
    <span className={className}>
      {displayText}
      <span className="animate-pulse">|</span>
    </span>
  )
}
