"use client"

import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Volume2, VolumeX, Music, Play, Pause, SkipBack, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"

interface AudioPlayerProps {
  audioSrc?: string
  isVisible: boolean
  onToggleVisibility: () => void
  thunderMuted: boolean
  setThunderMuted: (muted: boolean) => void
  rainMuted: boolean
  setRainMuted: (muted: boolean) => void
  musicMuted: boolean
  setMusicMuted: (muted: boolean) => void
  volume: number
  setVolume: (volume: number) => void
  thunderVolume?: number
  setThunderVolume?: (volume: number) => void
  rainVolume?: number
  setRainVolume?: (volume: number) => void
  musicVolume?: number
  setMusicVolume?: (volume: number) => void
}

export function AudioPlayer({
  audioSrc = "",
  isVisible,
  onToggleVisibility,
  thunderMuted,
  setThunderMuted,
  rainMuted,
  setRainMuted,
  musicMuted,
  setMusicMuted,
  volume,
  setVolume,
  thunderVolume = 50,
  setThunderVolume = () => {},
  rainVolume = 50,
  setRainVolume = () => {},
  musicVolume = 50,
  setMusicVolume = () => {},
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (!audioRef.current) return

    const audio = audioRef.current

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
    }

    const handleLoadedMetadata = () => {
      setDuration(audio.duration)
    }

    const handleEnded = () => {
      setIsPlaying(false)
      setCurrentTime(0)
    }

    audio.addEventListener("timeupdate", handleTimeUpdate)
    audio.addEventListener("loadedmetadata", handleLoadedMetadata)
    audio.addEventListener("ended", handleEnded)

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate)
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata)
      audio.removeEventListener("ended", handleEnded)
    }
  }, [])

  useEffect(() => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.error("Failed to play audio:", err)
        setIsPlaying(false)
      })
    } else {
      audioRef.current.pause()
    }
  }, [isPlaying])

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.volume = volume / 100
  }, [volume])

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (value: number[]) => {
    if (!audioRef.current) return
    const newTime = value[0]
    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`
  }

  const skipForward = () => {
    if (!audioRef.current) return
    audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 10, duration)
  }

  const skipBackward = () => {
    if (!audioRef.current) return
    audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 10, 0)
  }

  return (
    <>
      {/* Audio element */}
      {audioSrc && <audio ref={audioRef} src={audioSrc} preload="metadata" />}

      {/* Toggle button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          variant="outline"
          size="icon"
          className="rounded-full bg-black/50 backdrop-blur-md border-gray-700 text-gray-400 hover:text-white hover:bg-black/70"
          onClick={onToggleVisibility}
        >
          {isVisible ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </Button>
      </div>

      {/* Audio controls panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 20 }}
        transition={{ duration: 0.3 }}
        className={`fixed bottom-20 right-6 z-50 bg-black/70 backdrop-blur-md p-4 rounded-lg border border-gray-800 w-80 ${!isVisible ? "pointer-events-none" : ""}`}
      >
        <h3 className="text-gray-300 font-medium mb-4 flex items-center">
          <Volume2 size={16} className="mr-2" /> Sound Controls
        </h3>

        <div className="space-y-4">
          {/* Thunder control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Thunder</span>
              <Button
                variant="ghost"
                size="sm"
                className={`${thunderMuted ? "text-gray-600" : "text-gray-300"}`}
                onClick={() => setThunderMuted(!thunderMuted)}
              >
                {thunderMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </Button>
            </div>
            {!thunderMuted && (
              <div className="pl-2">
                <Slider
                  value={[thunderVolume]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={(value) => setThunderVolume(value[0])}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Rain control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Rain</span>
              <Button
                variant="ghost"
                size="sm"
                className={`${rainMuted ? "text-gray-600" : "text-gray-300"}`}
                onClick={() => setRainMuted(!rainMuted)}
              >
                {rainMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </Button>
            </div>
            {!rainMuted && (
              <div className="pl-2">
                <Slider
                  value={[rainVolume]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={(value) => setRainVolume(value[0])}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Music control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Music</span>
              <Button
                variant="ghost"
                size="sm"
                className={`${musicMuted ? "text-gray-600" : "text-gray-300"}`}
                onClick={() => setMusicMuted(!musicMuted)}
              >
                {musicMuted ? <VolumeX size={16} /> : <Music size={16} />}
              </Button>
            </div>
            {!musicMuted && (
              <div className="pl-2">
                <Slider
                  value={[musicVolume]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={(value) => setMusicVolume(value[0])}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Master Volume slider */}
          <div className="space-y-2 pt-2 border-t border-gray-800">
            <div className="flex justify-between">
              <span className="text-gray-400 text-sm">Master Volume</span>
              <span className="text-gray-400 text-sm">{volume}%</span>
            </div>
            <Slider
              value={[volume]}
              min={0}
              max={100}
              step={1}
              onValueChange={(value) => setVolume(value[0])}
              className="w-full"
            />
          </div>

          {/* Music player controls */}
          {audioSrc && (
            <div className="pt-3 mt-3 border-t border-gray-800">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400 text-xs">{formatTime(currentTime)}</span>
                <span className="text-gray-400 text-xs">{formatTime(duration)}</span>
              </div>

              {/* Progress bar */}
              <Slider
                value={[currentTime]}
                min={0}
                max={duration || 100}
                step={0.1}
                onValueChange={handleSeek}
                className="w-full mb-3"
              />

              {/* Playback controls */}
              <div className="flex justify-center items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-400 hover:text-gray-200"
                  onClick={skipBackward}
                >
                  <SkipBack size={18} />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full bg-gray-800 border-gray-700 text-gray-300 hover:text-white hover:bg-gray-700"
                  onClick={togglePlay}
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                </Button>

                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-200" onClick={skipForward}>
                  <SkipForward size={18} />
                </Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </>
  )
}
