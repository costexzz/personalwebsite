"use client"

import type React from "react"
import { Analytics } from "@vercel/analytics/react"
import { useState, useEffect, useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Menu, X, Github, ExternalLink } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { TiltCard } from "@/components/tilt-card"
import { DiscordProfile } from "@/components/discord-profile"
import { AudioPlayer } from "@/components/audio-player"
import { ParticleField } from "@/components/particle-field"
import { TypingEffect } from "@/components/typing-effect"
import { CustomCursor } from "@/components/custom-cursor"
import { SkillChart } from "@/components/skill-chart"
import { Timeline } from "@/components/timeline"
import { SpeedInsights } from "@vercel/speed-insights/next"

export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [cursorPoints, setCursorPoints] = useState<{ x: number; y: number; opacity: number }[]>([])
  const [lightningBolts, setLightningBolts] = useState<
    Array<{ id: number; path: string; opacity: number; x: number; y: number }>
  >([])
  const [audioControlsVisible, setAudioControlsVisible] = useState(false)
  const [thunderMuted, setThunderMuted] = useState(false)
  const [rainMuted, setRainMuted] = useState(false)
  const [musicMuted, setMusicMuted] = useState(false)
  const [volume, setVolume] = useState(50)
  const [isLoading, setIsLoading] = useState(false)
  const [isThunderPlaying, setIsThunderPlaying] = useState(false)
  const [thunderVolume, setThunderVolume] = useState(90)
  const [rainVolume, setRainVolume] = useState(50)
  const [musicVolume, setMusicVolume] = useState(80)
  const [audioEnabled, setAudioEnabled] = useState(false)

  const rainRef = useRef<HTMLCanvasElement>(null)
  const thunderSoundRef = useRef<HTMLAudioElement>(null)
  const ambientSoundRef = useRef<HTMLAudioElement>(null)
  const rainSoundRef = useRef<HTMLAudioElement>(null)
  const boltIdRef = useRef(0)
  const { scrollY } = useScroll()

  // Parallax effect values
  const backgroundY = useTransform(scrollY, [0, 1000], [0, 300])
  const lightsY = useTransform(scrollY, [0, 1000], [0, 150])
  const titleY = useTransform(scrollY, [0, 300], [0, 100])

  // Update volumes when volume or mute state changes
  useEffect(() => {
    if (thunderSoundRef.current) {
      thunderSoundRef.current.volume = thunderMuted ? 0 : (volume / 100) * (thunderVolume / 100) * 0.4
    }
  }, [thunderMuted, volume, thunderVolume])

  useEffect(() => {
    if (ambientSoundRef.current) {
      ambientSoundRef.current.volume = musicMuted ? 0 : (volume / 100) * (musicVolume / 100) * 0.9
    }
  }, [musicMuted, volume, musicVolume])

  useEffect(() => {
    if (rainSoundRef.current) {
      rainSoundRef.current.volume = rainMuted ? 0 : (volume / 100) * (rainVolume / 100) * 0.15
    }
  }, [rainMuted, volume, rainVolume])

  // Handle ambient music muting
  useEffect(() => {
    if (ambientSoundRef.current) {
      if (musicMuted) {
        ambientSoundRef.current.pause()
      } else {
        ambientSoundRef.current.play().catch(() => {
          console.log("Ambient music couldn't play automatically")
        })
      }
    }
  }, [musicMuted])

  // Handle rain sound muting
  useEffect(() => {
    if (rainSoundRef.current) {
      if (rainMuted) {
        rainSoundRef.current.pause()
      } else {
        rainSoundRef.current.play().catch(() => {
          console.log("Rain sound couldn't play automatically")
        })
      }
    }
  }, [rainMuted])

  const createLightningBolt = () => {
    const id = boltIdRef.current++
    const startX = Math.random() * window.innerWidth
    const startY = -100
    const endX = startX + (Math.random() * 300 - 150)
    const endY = Math.random() * (window.innerHeight / 2) + 100

    let path = `M${startX},${startY} `
    let x = startX
    let y = startY
    const segments = Math.floor(Math.random() * 4) + 4

    for (let i = 0; i < segments; i++) {
      const nextX = x + (endX - x) * ((i + 1) / segments) + (Math.random() * 80 - 40)
      const nextY = y + (endY - y) * ((i + 1) / segments)
      path += `L${nextX},${nextY} `
      x = nextX
      y = nextY
    }

    const branches = Math.floor(Math.random() * 4) + 1
    for (let i = 0; i < branches; i++) {
      const branchStartX = x - (x - startX) * (Math.random() * 0.8)
      const branchStartY = y - (y - startY) * (Math.random() * 0.8)
      const branchEndX = branchStartX + (Math.random() * 150 - 75)
      const branchEndY = branchStartY + Math.random() * 150
      path += `M${branchStartX},${branchStartY} L${branchEndX},${branchEndY} `
    }

    return {
      id,
      path,
      opacity: 0.8 + Math.random() * 0.2,
      x: startX,
      y: startY,
    }
  }

  // Random thunder timing
  useEffect(() => {
    const thunderInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        triggerLightning()
      }
    }, 8000)

    return () => clearInterval(thunderInterval)
  }, [thunderMuted, volume, thunderVolume])

  // Function to start audio
  const startAudio = () => {
    if (ambientSoundRef.current && rainSoundRef.current) {
      // Setup ambient music
      ambientSoundRef.current.loop = true
      ambientSoundRef.current.volume = musicMuted ? 0 : (volume / 100) * (musicVolume / 100) * 0.9
      
      // Setup rain sound
      rainSoundRef.current.loop = true
      rainSoundRef.current.volume = rainMuted ? 0 : (volume / 100) * (rainVolume / 100) * 0.15
      
      // Start both sounds
      Promise.all([
        ambientSoundRef.current.play().catch(err => {
          if (err.name === 'NotAllowedError') {
            console.log('Audio playback requires user interaction')
            return
          }
          console.error('Failed to play ambient music:', err)
        }),
        rainSoundRef.current.play().catch(err => {
          if (err.name === 'NotAllowedError') {
            console.log('Audio playback requires user interaction')
            return
          }
          console.error('Failed to play rain sound:', err)
        })
      ]).then(() => {
        console.log("Audio started successfully")
        setAudioEnabled(true)
      }).catch((err) => {
        if (err.name !== 'NotAllowedError') {
          console.error("Failed to play audio:", err)
        }
      })
    }
  }

  // Start audio when user enables it
  useEffect(() => {
    if (audioEnabled) {
      startAudio()
    }
  }, [audioEnabled])

  // Thunder effect
  const triggerLightning = () => {
    // Only trigger if thunder isn't currently playing
    if (!isThunderPlaying && !thunderMuted && thunderSoundRef.current) {
      setIsThunderPlaying(true)
      
      // Play thunder sound with delay
      setTimeout(() => {
        const thunder = thunderSoundRef.current
        if (thunder) {
          thunder.volume = (volume / 100) * (thunderVolume / 100) * (0.3 + Math.random() * 0.2)
          thunder.currentTime = 0
          thunder.play()
            .then(() => {
              // Wait for thunder sound to finish
              setTimeout(() => {
                setIsThunderPlaying(false)
              }, thunder.duration * 1000)
            })
            .catch(err => {
              setIsThunderPlaying(false)
              if (err.name !== 'NotAllowedError') {
                console.log("Thunder sound couldn't play automatically")
              }
            })
        }
      }, Math.random() * 1000 + 100)

      // Create 1-3 lightning bolts
      const numBolts = Math.floor(Math.random() * 3) + 1
      const bolts = []

      for (let i = 0; i < numBolts; i++) {
        bolts.push(createLightningBolt())
      }

      setLightningBolts(bolts)

      // Remove lightning after a short time
      setTimeout(() => {
        setLightningBolts([])
      }, 200)

      // Sometimes do a second flash
      if (Math.random() > 0.6) {
        setTimeout(() => {
          const secondBolts = []
          for (let i = 0; i < Math.floor(Math.random() * 2) + 1; i++) {
            secondBolts.push(createLightningBolt())
          }
          setLightningBolts(secondBolts)

          setTimeout(() => {
            setLightningBolts([])
          }, 100)
        }, 300)
      }
    }
  }

  // Rain effect
  useEffect(() => {
    const canvas = rainRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const resizeCanvas = () => {
      if (canvas) {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
    }

    window.addEventListener("resize", resizeCanvas)

    // Rain drops
    const raindrops: { x: number; y: number; length: number; speed: number; opacity: number }[] = []

    for (let i = 0; i < 300; i++) {
      raindrops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        length: Math.random() * 20 + 5,
        speed: Math.random() * 15 + 10,
        opacity: Math.random() * 0.2 + 0.1,
      })
    }

    const drawRain = () => {
      if (!ctx || !canvas) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Only draw rain if not muted
      if (!rainMuted) {
        raindrops.forEach((drop) => {
          ctx.beginPath()
          ctx.strokeStyle = `rgba(174, 194, 224, ${drop.opacity})`
          ctx.lineWidth = 1
          ctx.moveTo(drop.x, drop.y)
          ctx.lineTo(drop.x, drop.y + drop.length)
          ctx.stroke()

          drop.y += drop.speed

          if (drop.y > canvas.height) {
            drop.y = 0 - drop.length
            drop.x = Math.random() * canvas.width
          }
        })
      }

      requestAnimationFrame(drawRain)
    }

    drawRain()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [rainMuted])

  // Mouse trail effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })

      // Add point to cursor trail
      setCursorPoints((prev) => {
        const newPoint = {
          x: e.clientX,
          y: e.clientY,
          opacity: 0.7,
        }

        // Keep only the last 10 points
        const updatedPoints = [...prev, newPoint].slice(-10)

        return updatedPoints
      })
    }

    window.addEventListener("mousemove", handleMouseMove)

    // Fade out cursor points
    const fadeInterval = setInterval(() => {
      setCursorPoints((prev) =>
        prev
          .map((point) => ({
            ...point,
            opacity: point.opacity > 0.05 ? point.opacity - 0.05 : 0,
          }))
          .filter((point) => point.opacity > 0),
      )
    }, 50)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      clearInterval(fadeInterval)
    }
  }, [])

  const handleGetInTouch = () => {
    setIsLoading(true);
    // Try to open Discord app first
    window.location.href = "discord://-/users/1075878656004120576";
    // After a delay, if Discord app didn't open, try web version
    setTimeout(() => {
      window.location.href = "https://discord.com/users/1075878656004120576";
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 overflow-hidden relative">
      {/* Custom cursor */}
      <CustomCursor />

      {/* Particle background */}
      <ParticleField />

      {/* Thunder sound */}
      <audio
        ref={thunderSoundRef}
        preload="auto"
        src="/sounds/distant-thunder-clap_gentle-72248 (mp3cut.net).mp3"
      ></audio>

      {/* Rain sound */}
      <audio
        ref={rainSoundRef}
        preload="auto"
        loop
        src="/sounds/Sleep Sounds Rain No Thunder (75 Minutes) (mp3cut.net).mp3"
      ></audio>

      {/* Ambient music */}
      <audio
        ref={ambientSoundRef}
        preload="auto"
        loop
        src="/sounds/milk cassette x.mp3.mp3"
      ></audio>

      {/* Dark background with parallax */}
      <motion.div className="absolute inset-0 z-0 overflow-hidden" style={{ y: backgroundY }}>
        <Image
          src="/images/dark-night.png"
          fill
          alt="Dark night background"
          className="object-cover opacity-40"
          priority
        />
        <div className="absolute inset-0 bg-black/85"></div>

        {/* Distant lights with parallax */}
        <motion.div className="absolute inset-0" style={{ y: lightsY }}>
          {[
            { x: 15, y: 30, size: 3, color: "rgba(255, 200, 100, 0.4)" },
            { x: 25, y: 25, size: 2, color: "rgba(255, 200, 100, 0.3)" },
            { x: 80, y: 20, size: 4, color: "rgba(255, 255, 255, 0.2)" },
            { x: 60, y: 15, size: 2, color: "rgba(255, 255, 255, 0.15)" },
            { x: 90, y: 25, size: 1, color: "rgba(255, 100, 100, 0.2)" },
          ].map((light, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: light.size,
                height: light.size,
                left: `${light.x}%`,
                top: `${light.y}%`,
                backgroundColor: light.color,
                boxShadow: `0 0 ${light.size * 2}px ${light.size / 2}px ${light.color}`,
              }}
              animate={{
                opacity: [0.5, 0.8, 0.5],
                scale: [1, 1.2, 1],
              }}
              transition={{
                opacity: {
                  duration: Math.random() * 4 + 3,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "reverse",
                },
                scale: {
                  duration: Math.random() * 5 + 5,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "reverse",
                },
              }}
            />
          ))}
        </motion.div>
      </motion.div>

      {/* Lightning bolts */}
      <svg className="absolute inset-0 z-10 pointer-events-none w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="15" result="blur" /> {/* Increased from 10 to 15 */}
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        {lightningBolts.map((bolt) => (
          <path
            key={bolt.id}
            d={bolt.path}
            stroke="white"
            strokeWidth="3" /* Increased from 2 to 3 */
            fill="none"
            opacity={bolt.opacity}
            filter="url(#glow)"
          />
        ))}
      </svg>

      {/* Rain canvas */}
      <canvas ref={rainRef} className="absolute inset-0 z-20 pointer-events-none" />

      {/* Cursor trail */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {cursorPoints.map((point, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-gray-400"
            style={{
              left: point.x,
              top: point.y,
              opacity: point.opacity,
              scale: 1 - i * 0.08,
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 - i * 0.08 }}
            transition={{ duration: 0.2 }}
          />
        ))}
      </div>

      {/* Audio player component */}
      <AudioPlayer
        audioSrc="" // Add your music URL here when you have it
        isVisible={audioControlsVisible}
        onToggleVisibility={() => setAudioControlsVisible(!audioControlsVisible)}
        thunderMuted={thunderMuted}
        setThunderMuted={setThunderMuted}
        rainMuted={rainMuted}
        setRainMuted={setRainMuted}
        musicMuted={musicMuted}
        setMusicMuted={setMusicMuted}
        volume={volume}
        setVolume={setVolume}
        thunderVolume={thunderVolume}
        setThunderVolume={setThunderVolume}
        rainVolume={rainVolume}
        setRainVolume={setRainVolume}
        musicVolume={musicVolume}
        setMusicVolume={setMusicVolume}
      />

      {/* Header */}
      <header className="relative z-30 px-6 py-4 flex justify-between items-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-2"
        >
          <motion.span
            className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-400 to-gray-600"
            whileHover={{
              scale: 1.05,
              backgroundImage: "linear-gradient(to right, rgb(156, 163, 175), rgb(209, 213, 219))",
            }}
          >
            ihatelust
          </motion.span>
        </motion.div>

        {/* Desktop Navigation */}
        <motion.nav
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="hidden md:flex items-center gap-8"
        >
          <NavLink href="#projects" onClick={() => {
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
          }}>Projects</NavLink>
          <NavLink href="#skills" onClick={() => {
            document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
          }}>Skills</NavLink>
          <NavLink href="#timeline" onClick={() => {
            document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
          }}>Timeline</NavLink>
          <NavLink href="#about" onClick={() => {
            document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
          }}>About</NavLink>
          <NavLink href="#contact" onClick={() => {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          }}>Contact</NavLink>
        </motion.nav>

        {/* Mobile menu button */}
        <div className="md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-100">
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </Button>
        </div>
      </header>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center gap-8 md:hidden"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(false)}
            className="absolute top-4 right-4 text-slate-100"
          >
            <X size={24} />
          </Button>
          <NavLink 
            href="#projects" 
            onClick={() => {
              setIsMenuOpen(false);
              document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Projects
          </NavLink>
          <NavLink 
            href="#skills" 
            onClick={() => {
              setIsMenuOpen(false);
              document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Skills
          </NavLink>
          <NavLink 
            href="#timeline" 
            onClick={() => {
              setIsMenuOpen(false);
              document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Timeline
          </NavLink>
          <NavLink 
            href="#about" 
            onClick={() => {
              setIsMenuOpen(false);
              document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            About
          </NavLink>
          <NavLink 
            href="#contact" 
            onClick={() => {
              setIsMenuOpen(false);
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Contact
          </NavLink>
        </motion.div>
      )}

      {/* Start Experience Button */}
      {!audioEnabled && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="relative">
            {/* Button container with animations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              {/* Outer glow */}
              <motion.div
                className="absolute -inset-2 bg-gradient-to-r from-gray-800/20 via-gray-700/20 to-gray-800/20 rounded-xl blur-md"
                animate={{
                  opacity: [0.5, 0.3, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              {/* The actual button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setAudioEnabled(true)}
                className="relative px-10 py-4 bg-gradient-to-br from-gray-900 to-gray-800 
                         rounded-lg border border-gray-700/50 shadow-xl 
                         overflow-hidden group"
              >
                {/* Inner gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-gray-800/5 to-white/5" />
                
                {/* Animated shine effect */}
                <div className="absolute inset-0 overflow-hidden">
                  <motion.div
                    className="w-[200%] h-full"
                    animate={{
                      x: ["100%", "-100%"],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                      repeatDelay: 1
                    }}
                    style={{
                      background: "linear-gradient(90deg, transparent, transparent, rgba(255,255,255,0.1), transparent, transparent)"
                    }}
                  />
                </div>

                {/* Button content */}
                <div className="relative flex items-center justify-center gap-2">
                  <motion.span 
                    className="text-xl font-medium bg-clip-text text-transparent bg-gradient-to-r from-gray-200 to-gray-400"
                    animate={{
                      opacity: [0.8, 1, 0.8],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    Start Experience
                  </motion.span>
                </div>

                {/* Bottom highlight */}
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gray-500/20 to-transparent" />
              </motion.button>
            </motion.div>

            {/* Disclaimer text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] text-gray-500/60 whitespace-nowrap font-light tracking-wider"
            >
              (this is just so the audio starts)
            </motion.p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-30 container mx-auto px-4 pt-20 pb-32">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="text-center mb-32"
        >
          <motion.div className="space-y-10 mb-16">
            <motion.h1
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl md:text-7xl font-bold pt-12 pb-4 leading-relaxed bg-clip-text text-transparent bg-gradient-to-r from-gray-400 via-gray-300 to-gray-500"
              style={{ y: useTransform(scrollY, [0, 300], [0, 50]) }}
            >
              <TypingEffect text="lusty's ass website" typingSpeed={80} delayAfterTyping={3000} className="inline-block" />
            </motion.h1>
            <motion.p
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-gray-500 max-w-2xl mx-auto"
              style={{ y: useTransform(scrollY, [0, 300], [0, 30]) }}
            >
              Building digital experiences that blend creativity with technology
              <br />
              <br />
              remember to join .gg/last!
            </motion.p>
          </motion.div>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <TiltCard>
              <Button 
                className="bg-gray-900 hover:bg-gray-800 text-gray-300 px-8 py-6 w-full"
                onClick={() => {
                  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Explore Projects
              </Button>
            </TiltCard>
            <TiltCard>
              <Button 
                variant="outline" 
                className="border-gray-800 text-gray-400 hover:bg-gray-900/30 px-8 py-6 w-full relative"
                onClick={handleGetInTouch}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    <span className="ml-2">Hang tight...</span>
                  </div>
                ) : (
                  "Get in Touch"
                )}
              </Button>
            </TiltCard>
          </motion.div>
        </motion.section>

        {/* Discord Profile Section */}
        <section className="mb-32 mt-48">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold mb-24 text-center text-gray-400"
          >
            Some of my accounts
          </motion.h2>

          <div className="flex flex-col md:flex-row justify-center gap-6 max-w-5xl mx-auto">
            {/* User Discord Profile */}
            <div className="flex-1">
              <TiltCard className="h-full">
                <DiscordProfile type="user" />
              </TiltCard>
            </div>

            {/* Bot Discord Profile */}
            <div className="flex-1">
              <TiltCard className="h-full">
                <DiscordProfile type="bot" />
              </TiltCard>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="mb-32">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold mb-16 text-center text-gray-400"
          >
            Featured Projects
          </motion.h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Project Card 1 */}
            <TiltCard>
              <ProjectCard
                title="nexsso"
                description="A revolutionary SaaS that transforms the boring ticketing experience into something fast using AI."
                tags={["Next.js", "Shadcn", "AWS S3", "Auth.js", "OpenAI API", "Stripe"]}
                delay={0.2}
              />
            </TiltCard>

            {/* Project Card 2 */}
            <TiltCard>
              <ProjectCard
                title="/gamelog"
                description="A Discord bot that was designed to help with the tedious experience of logging games. Has helpful features so you keep track of what you're doing on your favorite games."
                tags={["React", "Javascript", "Railway", "Discord.js"]}
                delay={0.4}
              />
            </TiltCard>
          </div>
        </section>

        {/* Skills Section */}
        <section id="skills" className="mb-32">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold mb-16 text-center text-gray-400"
          >
            Skills & Expertise
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative max-w-4xl mx-auto"
          >
            <div className="bg-black/70 backdrop-blur-sm rounded-xl p-8 border border-gray-800">
              <SkillChart />
            </div>
          </motion.div>
        </section>

        {/* Timeline Section */}
        <section id="timeline" className="mb-32">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold mb-16 text-center text-gray-400"
          >
            My Journey
          </motion.h2>

          <div className="max-w-5xl mx-auto px-4">
            <Timeline />
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="mb-32">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold mb-16 text-center text-gray-400"
          >
            About Me
          </motion.h2>

          <div className="relative group max-w-5xl mx-auto">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>
            <div className="relative bg-black/90 backdrop-blur-sm rounded-xl p-8 flex flex-col md:flex-row gap-8">
              <div className="md:w-1/3 flex flex-col items-center">
                <motion.div
                  className="w-48 h-48 rounded-xl overflow-hidden mb-6 ring-2 ring-gray-800"
                  whileHover={{ scale: 1.05 }}
                  animate={{
                    y: [0, -10, 0],
                    rotateZ: [0, 2, 0, -2, 0],
                  }}
                  transition={{
                    y: {
                      duration: 6,
                      repeat: Number.POSITIVE_INFINITY,
                      repeatType: "reverse",
                    },
                    rotateZ: {
                      duration: 10,
                      repeat: Number.POSITIVE_INFINITY,
                      repeatType: "reverse",
                    },
                  }}
                >
                  <Image
                    src="../images/060ef4b583aa0c0b45b7166c31f8a2a4.jpg"
                    width={200}
                    height={200}
                    alt="Profile picture showing someone with white hair from behind, working on a laptop"
                    className="object-cover w-full h-full filter grayscale"
                  />
                </motion.div>
                <div className="flex gap-4 justify-center">
                  <SocialButton 
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                      </svg>
                    } 
                    href="https://open.spotify.com/user/a8k8n8gm5rm7avu0myj7udpi7" 
                    label="Spotify" 
                  />
                  <SocialButton
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                      </svg>
                    }
                    href="https://x.com/x_ihatelust"
                    label="Twitter"
                  />
                  <SocialButton
                    icon={
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        width="20" 
                        height="20" 
                        viewBox="0 0 24 24" 
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ transform: "rotate(20deg)" }}
                      >
                        <path d="M4 4h16v16H4z" />
                        <path d="M9 9h6v6H9z" />
                      </svg>
                    }
                    href="https://www.roblox.com/users/319189598/profile"
                    label="Roblox"
                  />
                  <SocialButton
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                      </svg>
                    }
                    href="https://www.instagram.com/ig.icantbesaved"
                    label="Instagram"
                  />
                </div>
              </div>
              <div className="md:w-2/3">
                <motion.h3
                  className="text-2xl font-bold mb-4 text-gray-400"
                  whileInView={{
                    opacity: [0, 1],
                    x: [-20, 0],
                  }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  ihatelust
                </motion.h3>
                <div className="space-y-4 text-lg text-gray-500">
                  <motion.p
                    whileInView={{
                      opacity: [0, 1],
                      x: [-20, 0],
                    }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    I'm a creative developer passionate about building immersive digital experiences that push the
                    boundaries of what's possible on the web. With expertise in modern frontend technologies and a
                    background in design, I create applications that are both beautiful and functional.
                  </motion.p>
                  <motion.p
                    whileInView={{
                      opacity: [0, 1],
                      x: [-20, 0],
                    }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    When I'm not coding, you can find me playing games, working out, or doing dumb shit on Discord.
                  </motion.p>
                  <motion.div
                    className="pt-4"
                    whileInView={{
                      opacity: [0, 1],
                      y: [20, 0],
                    }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <TiltCard>
                      <TimezoneMessage />
                    </TiltCard>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <motion.section
          id="contact"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-400">Let's Connect</h2>
          <p className="text-lg text-gray-500 mb-8">
            Have a project in mind that you want me to do or just want to say hello? Don't be scared to contact me!
          </p>
          <TiltCard>
            <Button 
              className="bg-gray-900 hover:bg-gray-800 text-gray-400 px-8 py-6 text-lg border border-gray-800 w-full relative"
              onClick={handleGetInTouch}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  <span className="ml-2">Hang tight...</span>
                </div>
              ) : (
                "Get in Touch"
              )}
            </Button>
          </TiltCard>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="relative z-30 border-t border-gray-900 py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-600 mb-4 md:mb-0">© {new Date().getFullYear()} ihatelust. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="https://open.spotify.com/user/a8k8n8gm5rm7avu0myj7udpi7" className="text-gray-600 hover:text-gray-400 transition-colors">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              <span className="sr-only">Spotify</span>
            </Link>
            <Link href="https://x.com/x_ihatelust" className="text-gray-600 hover:text-gray-400 transition-colors">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
              </svg>
              <span className="sr-only">Twitter</span>
            </Link>
            <Link href="https://www.roblox.com/users/319189598/profile" className="text-gray-600 hover:text-gray-400 transition-colors">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transform: "rotate(20deg)" }}
              >
                <path d="M4 4h16v16H4z" />
                <path d="M9 9h6v6H9z" />
              </svg>
              <span className="sr-only">Roblox</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* Analytics and Speed Insights */}
      <>
        <Analytics />
        <SpeedInsights />
      </>
    </div>
  )
}

// Navigation Link Component
function NavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
      <button 
        className="text-gray-500 hover:text-gray-300 transition-colors text-lg" 
        onClick={onClick}
      >
        {children}
      </button>
    </motion.div>
  )
}

// Project Card Component
function ProjectCard({
  title,
  description,
  tags,
  delay = 0,
}: {
  title: string
  description: string
  tags: string[]
  delay?: number
}) {
  return (
    <div className="relative group">
      <div className="relative bg-black/90 rounded-xl p-8 h-full flex flex-col">
        <div className="flex justify-between items-start mb-6">
          <motion.h3
            className="text-2xl font-bold text-gray-300"
            whileHover={{
              scale: 1.03,
              color: "rgb(209, 213, 219)",
              transition: { duration: 0.2 },
            }}
          >
            {title}
          </motion.h3>
          <div className="flex gap-3">
            <motion.div whileHover={{ scale: 1.2, rotate: 5 }} whileTap={{ scale: 0.9 }}>
              <Button variant="ghost" size="icon" className="text-gray-500 hover:text-gray-300">
                <Github size={20} />
                <span className="sr-only">GitHub</span>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.2, rotate: -5 }} whileTap={{ scale: 0.9 }}>
              <Button variant="ghost" size="icon" className="text-gray-500 hover:text-gray-300">
                <ExternalLink size={20} />
                <span className="sr-only">Visit site</span>
              </Button>
            </motion.div>
          </div>
        </div>
        <p className="text-gray-500 mb-6 flex-grow">{description}</p>
        <div className="flex flex-wrap gap-2 mt-auto">
          {tags.map((tag, index) => (
            <motion.span
              key={index}
              className="px-3 py-1 bg-gray-900 text-gray-500 text-sm rounded-full"
              whileHover={{
                backgroundColor: "rgb(31, 41, 55)",
                color: "rgb(209, 213, 219)",
                scale: 1.05,
              }}
            >
              {tag}
            </motion.span>
          ))}
        </div>
      </div>
    </div>
  )
}

// Social Button Component
function SocialButton({ icon, href, label }: { icon: React.ReactNode; href: string; label: string }) {
  return (
    <motion.div whileHover={{ scale: 1.2, rotate: 5 }} whileTap={{ scale: 0.9 }}>
      <Button
        asChild
        variant="ghost"
        size="icon"
        className="rounded-full bg-gray-900/50 hover:bg-gray-800/50 text-gray-500 hover:text-gray-300"
      >
        <Link href={href} aria-label={label}>
          {icon}
        </Link>
      </Button>
    </motion.div>
  )
}

// TimezoneMessage Component
function TimezoneMessage() {
  const [timeString, setTimeString] = useState("")
  const [isAwake, setIsAwake] = useState(true)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const lisbonTime = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Lisbon',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(now)

      // Get Lisbon hour for awake status
      const lisbonHour = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Lisbon' })).getHours()
      const isAwakeTime = lisbonHour >= 10 && lisbonHour < 23

      setTimeString(lisbonTime)
      setIsAwake(isAwakeTime)
    }

    updateTime()
    const interval = setInterval(updateTime, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 text-gray-400 text-lg">
      {isAwake ? (
        <p>It's currently <span className="font-bold text-gray-300">{timeString}</span> for me, so I'm probably awake. I'll get back to you soon.</p>
      ) : (
        <p>It's currently <span className="font-bold text-gray-300">{timeString}</span> in my timezone. I'm probably gaming or sleeping... or both? I'll reply when I wake up!</p>
      )}
    </div>
  )
}
