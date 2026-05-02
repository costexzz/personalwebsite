"use client"

import { useState, useEffect } from "react"
import Image from "next/image"

interface DiscordProfile {
  kv: {
    [key: string]: string
  }
  discord_user: {
    id: string
    username: string
    discriminator: string
    avatar: string
    banner?: string
    global_name?: string
    display_name?: string
    bot?: boolean
    guild_count?: number
    avatar_decoration_data?: {
      sku_id: string
      asset: string
      expires_at: null | string
    }
  }
  discord_status: "online" | "idle" | "dnd" | "offline"
  activities: Array<{
    type: number
    name: string
    state?: string
    details?: string
    assets?: {
      large_image?: string
      large_text?: string
      small_image?: string
      small_text?: string
    }
  }>
  spotify?: {
    album: string
    album_art_url: string
    artist: string
    song: string
  }
}

interface DiscordProfileProps {
  type?: "user" | "bot"
}

export function DiscordProfile({ type = "user" }: DiscordProfileProps) {
  const [profile, setProfile] = useState<DiscordProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const CACHE_KEY = `discord_profile_${type}`
    const CACHE_DURATION = 15 * 60 * 1000 // 15 minutes in milliseconds
    const POLL_INTERVAL = 5 * 60 * 1000 // 5 minutes in milliseconds
    const MAX_RETRIES = 3
    const RETRY_DELAY = 5000 // 5 seconds

    const fetchProfile = async () => {
      try {
        // Check cache first
        const cachedData = localStorage.getItem(CACHE_KEY)
        if (cachedData) {
          const { data, timestamp } = JSON.parse(cachedData)
          if (Date.now() - timestamp < CACHE_DURATION) {
            setProfile(data)
            setLoading(false)
            return
          }
        }

        // If no cache or cache expired, fetch new data
        setLoading(true)
        const response = await fetch(`/api/discord?type=${type}`)
        
        if (!response.ok) {
          const errorData = await response.json()
          
          // Handle rate limiting
          if (response.status === 429 && errorData.retry_after) {
            const retryAfter = errorData.retry_after * 1000 // Convert to milliseconds
            if (retryCount < MAX_RETRIES) {
              setRetryCount(prev => prev + 1)
              setTimeout(fetchProfile, retryAfter)
              return
            }
          }
          
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()

        // Update cache
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data,
          timestamp: Date.now()
        }))

        setProfile(data)
        setError(null)
        setRetryCount(0) // Reset retry count on success
      } catch (err) {
        console.error('Error fetching Discord profile:', err)
        setError("Failed to load Discord profile")
        
        // On error, try to use cached data if available
        const cachedData = localStorage.getItem(CACHE_KEY)
        if (cachedData) {
          const { data } = JSON.parse(cachedData)
          setProfile(data)
        }

        // Implement exponential backoff for retries
        if (retryCount < MAX_RETRIES) {
          const backoffDelay = RETRY_DELAY * Math.pow(2, retryCount)
          setRetryCount(prev => prev + 1)
          setTimeout(fetchProfile, backoffDelay)
        }
      } finally {
        setLoading(false)
      }
    }

    // Initial fetch
    fetchProfile()

    // Set up polling interval
    const interval = setInterval(fetchProfile, POLL_INTERVAL)

    // Cleanup
    return () => {
      clearInterval(interval)
    }
  }, [type, retryCount])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40 bg-black/50 backdrop-blur-sm rounded-xl">
        <div className="animate-pulse text-gray-500">Loading Discord profile...</div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="flex items-center justify-center h-40 bg-black/50 backdrop-blur-sm rounded-xl">
        <div className="text-gray-500">{error || "Failed to load Discord profile"}</div>
      </div>
    )
  }

  const getActivityType = (type: number) => {
    switch (type) {
      case 0:
        return "Playing"
      case 1:
        return "Streaming"
      case 2:
        return "Listening to"
      case 3:
        return "Watching"
      case 4:
        return "Custom"
      case 5:
        return "Competing"
      default:
        return "Playing"
    }
  }

  return (
    <div className="w-full bg-black/70 backdrop-blur-md rounded-xl overflow-hidden">
      <div className="relative">
        {/* Banner background */}
        <div className="h-32 bg-black relative overflow-hidden">
          {profile.discord_user.banner ? (
            <Image
              src={`https://cdn.discordapp.com/banners/${profile.discord_user.id}/${profile.discord_user.banner}.png?size=480`}
              alt={`${profile.discord_user.username}'s Discord banner`}
              fill
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-black"></div>
          )}
        </div>

        {/* Profile info */}
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="relative -mt-[40px] mb-3">
            <div className="relative inline-block">
              <div className="w-20 h-20 rounded-full overflow-hidden ring-4 ring-black bg-black">
                <Image
                  src={`https://cdn.discordapp.com/avatars/${profile.discord_user.id}/${profile.discord_user.avatar}.png`}
                  alt={`${profile.discord_user.username}'s Discord avatar`}
                  width={80}
                  height={80}
                  className="object-cover"
                />
              </div>
              <div
                className={`absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 border-black
                ${
                  profile.discord_status === "online"
                    ? "bg-green-500"
                    : profile.discord_status === "idle"
                      ? "bg-yellow-500"
                      : profile.discord_status === "dnd"
                        ? "bg-red-500"
                        : "bg-gray-500"
                }`}
              />
            </div>
          </div>

          {/* Username and activity */}
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-200">
              {profile.discord_user.display_name || profile.discord_user.global_name || profile.discord_user.username}
              {profile.discord_user.discriminator !== '0' && (
                <span className="text-gray-400 text-sm ml-1">#{profile.discord_user.discriminator}</span>
              )}
              {profile.discord_user.bot && (
                <span className="ml-2 px-1.5 py-0.5 bg-gray-800 rounded text-xs text-gray-400">BOT</span>
              )}
            </h3>

            {/* Activities */}
            {(profile.activities?.length > 0 || profile.spotify) && (
              <div className="mt-3 space-y-2">
                {profile.spotify && (
                  <div className="flex items-center gap-3 bg-[#0000004d] rounded-md p-2">
                    {profile.spotify.album_art_url && (
                      <Image
                        src={profile.spotify.album_art_url}
                        alt={`${profile.spotify.song} album art`}
                        width={60}
                        height={60}
                        className="rounded-md"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path fill="#1DB954" d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm3.67 11.54c-.15.24-.47.32-.71.17-1.96-1.2-4.43-1.47-7.33-.8-.28.06-.55-.11-.62-.39-.06-.28.11-.55.39-.62 3.18-.73 5.92-.42 8.1.9.24.15.32.47.17.71zm.98-2.18c-.19.3-.59.4-.89.21-2.24-1.38-5.65-1.78-8.3-.97-.34.1-.7-.09-.8-.43-.1-.34.09-.7.43-.8 3.03-.92 6.8-.47 9.33 1.1.3.19.4.59.21.89zm.08-2.27c-2.69-1.6-7.12-1.74-9.69-.96-.41.12-.85-.11-.97-.52-.12-.41.11-.85.52-.97C5.63 3.72 10.53 3.88 13.6 5.74c.37.22.5.71.28 1.08-.22.37-.71.5-1.08.28z"/>
                        </svg>
                        <span className="text-[#1DB954] text-sm font-medium">Spotify</span>
                      </div>
                      <div className="text-sm text-gray-200 font-medium truncate">{profile.spotify.song}</div>
                      <div className="text-sm text-gray-400 truncate">by {profile.spotify.artist}</div>
                      <div className="text-xs text-gray-500 truncate">on {profile.spotify.album}</div>
                    </div>
                  </div>
                )}

                {profile.activities
                  .filter(activity => activity.type !== 2 || !profile.spotify) // Don't show Spotify twice
                  .map((activity, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <div className={`w-2 h-2 rounded-full ${
                        profile.discord_status === "dnd" 
                          ? "bg-red-500" 
                          : profile.discord_status === "idle"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                      }`}></div>
                      <span className="text-gray-400">
                        {getActivityType(activity.type)} {activity.name}
                        {activity.state && ` - ${activity.state}`}
                        {activity.details && ` (${activity.details})`}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Additional information */}
          {profile.kv && Object.keys(profile.kv).length > 0 && (
            <div className="mt-4 space-y-2">
              {Object.entries(profile.kv).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500 font-medium">{key}:</span>
                  <span className="text-gray-400">{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Status indicator */}
          <div className="mt-4 pt-4 border-t border-gray-800">
            <div className="flex items-center">
              <div
                className={`w-3 h-3 rounded-full mr-2 
                ${
                  profile.discord_status === "online"
                    ? "bg-green-500"
                    : profile.discord_status === "idle"
                      ? "bg-yellow-500"
                      : profile.discord_status === "dnd"
                        ? "bg-red-500"
                        : "bg-gray-500"
                }`}
              />
              <span className="text-gray-400 text-sm">
                {profile.discord_status === "online"
                  ? "Online"
                  : profile.discord_status === "idle"
                    ? "Idle"
                    : profile.discord_status === "dnd"
                      ? "Do Not Disturb"
                      : "Offline"}
              </span>

              {type === "bot" && profile.discord_user.guild_count !== undefined && (
                <span className="ml-auto px-2 py-1 bg-gray-800 rounded-md text-xs text-gray-400">
                  {profile.discord_user.guild_count} {profile.discord_user.guild_count === 1 ? 'server' : 'servers'}
                </span>
              )}

              {type === "user" && (
                <span className="ml-auto px-2 py-1 bg-gray-800 rounded-md text-xs text-gray-400">
                  Last seen: Just now
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
