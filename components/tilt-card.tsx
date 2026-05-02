"use client"

import type React from "react"

import { useState, useRef, type ReactNode } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"

interface TiltCardProps {
  children: ReactNode
  className?: string
  tiltAmount?: number
  glareOpacity?: number
  perspective?: number
  scale?: number
}

export function TiltCard({
  children,
  className = "",
  tiltAmount = 10,
  glareOpacity = 0.2,
  perspective = 1000,
  scale = 1.05,
}: TiltCardProps) {
  const [isHovering, setIsHovering] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Motion values for tilt
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // Smoother animation with springs
  const springX = useSpring(x, { stiffness: 150, damping: 15 })
  const springY = useSpring(y, { stiffness: 150, damping: 15 })

  // Transform values for rotation
  const rotateX = useTransform(springY, [-0.5, 0.5], [tiltAmount, -tiltAmount])
  const rotateY = useTransform(springX, [-0.5, 0.5], [-tiltAmount, tiltAmount])

  // Glare effect position
  const glareX = useTransform(springX, [-0.5, 0.5], ["30%", "70%"])
  const glareY = useTransform(springY, [-0.5, 0.5], ["30%", "70%"])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return

    const rect = cardRef.current.getBoundingClientRect()

    // Calculate mouse position relative to card (0-1)
    const xPos = (e.clientX - rect.left) / rect.width
    const yPos = (e.clientY - rect.top) / rect.height

    // Convert to -0.5 to 0.5 range
    x.set(xPos - 0.5)
    y.set(yPos - 0.5)
  }

  const handleMouseEnter = () => {
    setIsHovering(true)
  }

  const handleMouseLeave = () => {
    setIsHovering(false)
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={cardRef}
      className={`relative overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: perspective,
        transformStyle: "preserve-3d",
        rotateX: rotateX,
        rotateY: rotateY,
        scale: isHovering ? scale : 1,
      }}
      whileHover={{ z: 10 }}
      transition={{ duration: 0.2 }}
    >
      {children}

      {/* Glare effect */}
      <motion.div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${glareX}px ${glareY}px, rgba(255,255,255,${glareOpacity}), transparent 70%)`,
          opacity: isHovering ? 1 : 0,
        }}
        transition={{ duration: 0.2 }}
      />
    </motion.div>
  )
}
