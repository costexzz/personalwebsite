"use client"

import type React from "react"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import {
  Search,
  Star,
  Copy,
  ChevronLeft,
  Zap,
  Shield,
  Info,
  Gamepad2,
  Music,
  Smile,
  Check,
  Clock,
  ArrowUpRight,
  Command,
  Filter,
  BookOpen,
  Terminal,
  Heart,
  Share2,
  Keyboard,
  BarChart2,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ParticleField } from "@/components/particle-field"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Define the command categories
const categories = [
  { id: "server", name: "Server", icon: <Zap size={16} className="text-blue-400" />, count: 285 },
  { id: "moderation", name: "Moderation", icon: <Shield size={16} className="text-red-400" />, count: 136 },
  { id: "information", name: "Information", icon: <Info size={16} className="text-yellow-400" />, count: 76 },
  { id: "roleplay", name: "Roleplay", icon: <Gamepad2 size={16} className="text-purple-400" />, count: 63 },
  { id: "music", name: "Music", icon: <Music size={16} className="text-green-400" />, count: 62 },
  { id: "fun", name: "Fun", icon: <Smile size={16} className="text-pink-400" />, count: 51 },
]

// Define the commands
const allCommands = [
  {
    id: "prefix",
    name: "prefix",
    description: "View guild prefix",
    category: "server",
    arguments: ["none"],
    permissions: ["none"],
    usage: "!prefix",
    examples: ["!prefix"],
    aliases: ["p"],
    cooldown: "3s",
  },
  {
    id: "prefix-remove",
    name: "prefix remove",
    description: "Remove command prefix for server",
    category: "server",
    arguments: ["none"],
    permissions: ["Administrator"],
    usage: "!prefix remove",
    examples: ["!prefix remove"],
    aliases: ["p remove", "p rm"],
    cooldown: "5s",
  },
  {
    id: "prefix-set",
    name: "prefix set",
    description: "Set command prefix for server",
    category: "server",
    arguments: ["prefix"],
    permissions: ["Administrator"],
    usage: "!prefix set <prefix>",
    examples: ["!prefix set !", "!prefix set ?", "!prefix set >"],
    aliases: ["p set"],
    cooldown: "5s",
  },
  {
    id: "prefix-self",
    name: "prefix self",
    description: "Set personal prefix across all servers with bleed",
    category: "server",
    arguments: ["prefix"],
    permissions: ["Tier 2 Only"],
    featured: true,
    usage: "!prefix self <prefix>",
    examples: ["!prefix self !", "!prefix self ?"],
    aliases: ["p self"],
    cooldown: "10s",
  },
  {
    id: "boosterrole",
    name: "boosterrole",
    description: "Create your own booster role",
    category: "roleplay",
    arguments: ["color", "name"],
    permissions: ["Booster Only"],
    usage: "!boosterrole <color> <name>",
    examples: ["!boosterrole #ff0000 Red Team", "!boosterrole blue Cool Blue"],
    aliases: ["br"],
    cooldown: "30s",
  },
  {
    id: "boosterrole-rename",
    name: "boosterrole rename",
    description: "Edit your booster roles name",
    category: "roleplay",
    arguments: ["new name"],
    permissions: ["Booster Only"],
    usage: "!boosterrole rename <new name>",
    examples: ["!boosterrole rename Awesome Role"],
    aliases: ["br rename"],
    cooldown: "30s",
  },
  {
    id: "play",
    name: "play",
    description: "Play a song from YouTube or Spotify",
    category: "music",
    arguments: ["song name or URL"],
    permissions: ["none"],
    usage: "!play <song name or URL>",
    examples: ["!play despacito", "!play https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
    aliases: ["p"],
    cooldown: "3s",
  },
  {
    id: "skip",
    name: "skip",
    description: "Skip the current song",
    category: "music",
    arguments: ["none"],
    permissions: ["none"],
    usage: "!skip",
    examples: ["!skip"],
    aliases: ["s", "next"],
    cooldown: "3s",
  },
  {
    id: "ban",
    name: "ban",
    description: "Ban a user from the server",
    category: "moderation",
    arguments: ["@user", "reason"],
    permissions: ["Ban Members"],
    usage: "!ban <@user> [reason]",
    examples: ["!ban @User", "!ban @User Breaking rules"],
    aliases: ["b"],
    cooldown: "5s",
  },
  {
    id: "purge",
    name: "purge",
    description: "Delete multiple messages at once",
    category: "moderation",
    arguments: ["amount"],
    permissions: ["Manage Messages"],
    usage: "!purge <amount>",
    examples: ["!purge 10", "!purge 50"],
    aliases: ["clear", "clean"],
    cooldown: "10s",
  },
  {
    id: "avatar",
    name: "avatar",
    description: "View a user's avatar",
    category: "information",
    arguments: ["@user"],
    permissions: ["none"],
    usage: "!avatar [@user]",
    examples: ["!avatar", "!avatar @User"],
    aliases: ["av", "pfp"],
    cooldown: "5s",
  },
  {
    id: "serverinfo",
    name: "serverinfo",
    description: "View information about the server",
    category: "information",
    arguments: ["none"],
    permissions: ["none"],
    usage: "!serverinfo",
    examples: ["!serverinfo"],
    aliases: ["si", "server"],
    cooldown: "10s",
  },
]

// Define popular commands
const popularCommands = ["prefix", "play", "ban", "avatar"]

export default function CommandsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("server")
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null)
  const [hoveredCommand, setHoveredCommand] = useState<string | null>(null)
  const [expandedCommand, setExpandedCommand] = useState<string | null>(null)
  const [lightningEffect, setLightningEffect] = useState(false)
  const [viewMode, setViewMode] = useState<"all" | "popular">("all")
  const containerRef = useRef<HTMLDivElement>(null)
  const [recentCommands, setRecentCommands] = useState<string[]>([])
  const [favoriteCommands, setFavoriteCommands] = useState<string[]>([])
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false)
  const [commandStats, setCommandStats] = useState<{ [key: string]: { uses: number; success: number } }>({})

  // Filter commands based on search, category, and view mode
  const filteredCommands = allCommands.filter((command) => {
    const matchesSearch =
      searchQuery === "" ||
      command.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      command.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      command.aliases.some((alias) => alias.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesCategory = command.category === activeCategory

    const matchesViewMode = viewMode === "all" || (viewMode === "popular" && popularCommands.includes(command.id))

    return matchesSearch && matchesCategory && matchesViewMode
  })

  // Copy command to clipboard and add to recent commands
  const copyToClipboard = (commandId: string) => {
    const command = allCommands.find((cmd) => cmd.id === commandId)
    if (!command) return

    navigator.clipboard.writeText(`!${command.name}`)
    setCopiedCommand(commandId)

    // Add to recent commands
    setRecentCommands((prev) => {
      const newRecent = [commandId, ...prev.filter((id) => id !== commandId)].slice(0, 5)
      return newRecent
    })

    setTimeout(() => {
      setCopiedCommand(null)
    }, 2000)
  }

  // Toggle expanded command
  const toggleExpandCommand = (commandId: string) => {
    if (expandedCommand === commandId) {
      setExpandedCommand(null)
    } else {
      setExpandedCommand(commandId)
    }
  }

  // Lightning effect when changing categories
  useEffect(() => {
    setLightningEffect(true)
    const timer = setTimeout(() => {
      setLightningEffect(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [activeCategory])

  // Get category color
  const getCategoryColor = (categoryId: string) => {
    switch (categoryId) {
      case "server":
        return "blue"
      case "moderation":
        return "red"
      case "information":
        return "yellow"
      case "roleplay":
        return "purple"
      case "music":
        return "green"
      case "fun":
        return "pink"
      default:
        return "gray"
    }
  }

  // Keyboard shortcuts handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement
        if (searchInput) searchInput.focus()
      }

      // Escape to clear search
      if (e.key === "Escape") {
        setSearchQuery("")
        setExpandedCommand(null)
      }

      // Shift + P to toggle popular view
      if (e.shiftKey && e.key === "p") {
        e.preventDefault()
        setViewMode(viewMode === "all" ? "popular" : "all")
      }

      // Shift + ? to show keyboard shortcuts
      if (e.shiftKey && e.key === "?") {
        e.preventDefault()
        setShowKeyboardShortcuts((prev) => !prev)
      }
    },
    [setSearchQuery, setExpandedCommand, viewMode, setViewMode],
  )

  // Set up keyboard shortcuts
  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [handleKeyDown])

  // Initialize mock command stats
  useEffect(() => {
    // Mock command usage statistics
    const mockStats: { [key: string]: { uses: number; success: number } } = {}
    allCommands.forEach((cmd) => {
      mockStats[cmd.id] = {
        uses: Math.floor(Math.random() * 1000) + 50,
        success: Math.floor(Math.random() * 90) + 10,
      }
    })
    setCommandStats(mockStats)
  }, [])

  // Toggle favorite commands
  const toggleFavorite = (commandId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setFavoriteCommands((prev) => {
      if (prev.includes(commandId)) {
        return prev.filter((id) => id !== commandId)
      } else {
        return [...prev, commandId]
      }
    })
  }

  // Share a command
  const shareCommand = (commandId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const command = allCommands.find((cmd) => cmd.id === commandId)
    if (!command) return

    // Create share text
    const shareText = `Check out this command: ${command.name}\n${command.description}\nUsage: ${command.usage}`

    // Use Web Share API if available
    if (navigator.share) {
      navigator
        .share({
          title: `Command: ${command.name}`,
          text: shareText,
          url: window.location.href,
        })
        .catch((err) => {
          console.error("Error sharing:", err)
          // Fallback to clipboard
          navigator.clipboard.writeText(shareText)
          alert("Copied share text to clipboard!")
        })
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(shareText)
      alert("Copied share text to clipboard!")
    }
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-black text-slate-100 overflow-hidden relative">
        {/* Particle background */}
        <ParticleField />

        {/* Dark overlay with gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/95 via-black/90 to-black/95 z-0"></div>

        {/* Background pattern */}
        <div className="absolute inset-0 z-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: "60px 60px",
            }}
          ></div>
        </div>

        {/* Lightning effect when changing categories */}
        <div
          className={`absolute inset-0 z-10 pointer-events-none bg-${getCategoryColor(
            activeCategory,
          )}-500/5 transition-opacity duration-300 ${lightningEffect ? "opacity-100" : "opacity-0"}`}
        ></div>

        {/* Main content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-6" ref={containerRef}>
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div className="flex items-center">
              <Link href="/" className="mr-4 text-gray-400 hover:text-gray-200 transition-colors">
                <motion.div whileHover={{ x: -3 }} className="flex items-center">
                  <ChevronLeft size={18} />
                  <span className="ml-1 text-sm">Home</span>
                </motion.div>
              </Link>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center"
              >
                <Command className="mr-2 text-gray-400" size={20} />
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-200 to-gray-400">
                  Commands
                </h1>
              </motion.div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="relative flex-grow md:w-64"
              >
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={14} />
                <Input
                  type="text"
                  placeholder="Search commands..."
                  className="pl-9 py-1 h-8 bg-gray-900/60 border-gray-800 text-gray-300 text-sm w-full rounded-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </motion.div>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`h-8 rounded-full px-3 ${
                      viewMode === "popular"
                        ? "bg-gray-800 text-gray-200 border-gray-700"
                        : "bg-transparent text-gray-500 border-gray-800"
                    }`}
                    onClick={() => setViewMode(viewMode === "all" ? "popular" : "all")}
                  >
                    <Filter size={14} className="mr-1" />
                    <span className="text-xs">{viewMode === "all" ? "All" : "Popular"}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Toggle between all and popular commands</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full px-3 bg-transparent text-gray-500 border-gray-800"
                    onClick={() => setShowKeyboardShortcuts(true)}
                  >
                    <Keyboard size={14} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Keyboard shortcuts</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="md:col-span-1 space-y-6">
              {/* Categories */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="bg-black/30 backdrop-blur-sm border border-gray-800/50 rounded-lg overflow-hidden"
              >
                <div className="p-3 border-b border-gray-800/50">
                  <h2 className="text-sm font-medium text-gray-400 flex items-center">
                    <BookOpen size={14} className="mr-2" />
                    Categories
                  </h2>
                </div>
                <div className="p-2">
                  {categories.map((category) => (
                    <motion.button
                      key={category.id}
                      className={`flex items-center justify-between w-full px-3 py-2 rounded-md mb-1 transition-all ${
                        activeCategory === category.id
                          ? `bg-${getCategoryColor(category.id)}-900/20 text-${getCategoryColor(category.id)}-400`
                          : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/30"
                      }`}
                      onClick={() => setActiveCategory(category.id)}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center">
                        <span className="mr-2">{category.icon}</span>
                        <span className="text-sm">{category.name}</span>
                      </div>
                      <span
                        className={`text-xs py-0.5 px-1.5 rounded-full ${
                          activeCategory === category.id
                            ? `bg-${getCategoryColor(category.id)}-500/20 text-${getCategoryColor(category.id)}-400`
                            : "bg-gray-800/40 text-gray-500"
                        }`}
                      >
                        {category.count}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Recent commands */}
              {recentCommands.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  className="bg-black/30 backdrop-blur-sm border border-gray-800/50 rounded-lg overflow-hidden"
                >
                  <div className="p-3 border-b border-gray-800/50">
                    <h2 className="text-sm font-medium text-gray-400 flex items-center">
                      <Clock size={14} className="mr-2" />
                      Recent Commands
                    </h2>
                  </div>
                  <div className="p-2">
                    {recentCommands.map((commandId) => {
                      const command = allCommands.find((cmd) => cmd.id === commandId)
                      if (!command) return null

                      return (
                        <motion.button
                          key={command.id}
                          className="flex items-center justify-between w-full px-3 py-2 rounded-md mb-1 text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all"
                          onClick={() => copyToClipboard(command.id)}
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center">
                            <span className="text-sm">{command.name}</span>
                          </div>
                          <Copy size={12} />
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {/* Favorite commands */}
              {favoriteCommands.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  className="bg-black/30 backdrop-blur-sm border border-gray-800/50 rounded-lg overflow-hidden"
                >
                  <div className="p-3 border-b border-gray-800/50">
                    <h2 className="text-sm font-medium text-gray-400 flex items-center">
                      <Heart size={14} className="mr-2 text-pink-400" />
                      Favorite Commands
                    </h2>
                  </div>
                  <div className="p-2">
                    {favoriteCommands.map((commandId) => {
                      const command = allCommands.find((cmd) => cmd.id === commandId)
                      if (!command) return null

                      return (
                        <motion.button
                          key={command.id}
                          className="flex items-center justify-between w-full px-3 py-2 rounded-md mb-1 text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all"
                          onClick={() => copyToClipboard(command.id)}
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center">
                            <span className="text-sm">{command.name}</span>
                          </div>
                          <Copy size={12} />
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {/* Command usage tips */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
                className="bg-black/30 backdrop-blur-sm border border-gray-800/50 rounded-lg overflow-hidden"
              >
                <div className="p-3 border-b border-gray-800/50">
                  <h2 className="text-sm font-medium text-gray-400 flex items-center">
                    <Terminal size={14} className="mr-2" />
                    Tips
                  </h2>
                </div>
                <div className="p-4 text-xs text-gray-500 space-y-2">
                  <p>• Click on a command to see examples and usage</p>
                  <p>• Use the copy button to copy the command</p>
                  <p>• Commands may have multiple aliases</p>
                  <p>• Some commands require special permissions</p>
                </div>
              </motion.div>
            </div>

            {/* Commands table */}
            <div className="md:col-span-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory + searchQuery + viewMode}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="relative overflow-hidden rounded-lg border border-gray-800/50 bg-black/30 backdrop-blur-sm"
                >
                  {/* Category accent line */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-${getCategoryColor(
                      activeCategory,
                    )}-500/80 to-transparent`}
                  ></div>

                  {filteredCommands.length > 0 ? (
                    <div className="divide-y divide-gray-800/50">
                      {filteredCommands.map((command, index) => (
                        <motion.div
                          key={command.id}
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="relative"
                        >
                          {/* Main command row */}
                          <div
                            className={`group relative transition-colors cursor-pointer ${
                              hoveredCommand === command.id || expandedCommand === command.id
                                ? `bg-${getCategoryColor(activeCategory)}-900/10`
                                : ""
                            }`}
                            onMouseEnter={() => setHoveredCommand(command.id)}
                            onMouseLeave={() => setHoveredCommand(null)}
                            onClick={() => toggleExpandCommand(command.id)}
                          >
                            <div className="grid grid-cols-12 gap-2 px-4 py-3">
                              {/* Command name */}
                              <div className="col-span-3 md:col-span-2 flex items-center">
                                {command.featured && (
                                  <Star className="mr-1.5 text-yellow-500" size={14} fill="currentColor" />
                                )}
                                <span className={`font-medium text-${getCategoryColor(activeCategory)}-300`}>
                                  {command.name}
                                </span>
                              </div>

                              {/* Description */}
                              <div className="col-span-9 md:col-span-4 text-sm text-gray-400">
                                {command.description}
                              </div>

                              {/* Arguments */}
                              <div className="col-span-12 md:col-span-3 flex items-center">
                                <span className="text-xs text-gray-500 mr-2">Args:</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {command.arguments.map((arg, i) =>
                                    arg !== "none" ? (
                                      <span
                                        key={i}
                                        className={`px-1.5 py-0.5 text-xs rounded-sm bg-${getCategoryColor(
                                          activeCategory,
                                        )}-900/30 text-${getCategoryColor(activeCategory)}-300/80`}
                                      >
                                        {arg}
                                      </span>
                                    ) : (
                                      <span key={i} className="text-gray-600 text-xs">
                                        none
                                      </span>
                                    ),
                                  )}
                                </div>
                              </div>

                              {/* Permissions */}
                              <div className="col-span-10 md:col-span-2 flex items-center">
                                <span className="text-xs text-gray-500 mr-2">Perms:</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {command.permissions.map((perm, i) =>
                                    perm !== "none" ? (
                                      <span
                                        key={i}
                                        className="px-1.5 py-0.5 bg-gray-800/80 text-gray-300 text-xs rounded-sm"
                                      >
                                        {perm}
                                      </span>
                                    ) : (
                                      <span key={i} className="text-gray-600 text-xs">
                                        none
                                      </span>
                                    ),
                                  )}
                                </div>
                              </div>

                              {/* Copy button */}
                              <div className="col-span-2 md:col-span-1 flex justify-end items-center gap-1">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className={`h-6 w-6 rounded-full ${
                                        favoriteCommands.includes(command.id)
                                          ? `bg-pink-500/20 text-pink-400`
                                          : "text-gray-500 hover:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
                                      }`}
                                      onClick={(e) => toggleFavorite(command.id, e)}
                                    >
                                      <Heart
                                        size={14}
                                        fill={favoriteCommands.includes(command.id) ? "currentColor" : "none"}
                                      />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>
                                      {favoriteCommands.includes(command.id)
                                        ? "Remove from favorites"
                                        : "Add to favorites"}
                                    </p>
                                  </TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className={`h-6 w-6 rounded-full ${
                                        copiedCommand === command.id
                                          ? `bg-${getCategoryColor(activeCategory)}-500/20 text-${getCategoryColor(
                                              activeCategory,
                                            )}-400`
                                          : "text-gray-500 hover:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        copyToClipboard(command.id)
                                      }}
                                    >
                                      {copiedCommand === command.id ? <Check size={14} /> : <Copy size={14} />}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Copy command</p>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            </div>

                            {/* Hover accent line */}
                            <motion.div
                              className={`absolute left-0 top-0 bottom-0 w-0.5 bg-${getCategoryColor(
                                activeCategory,
                              )}-400 opacity-0 group-hover:opacity-100 transition-opacity`}
                              initial={{ scaleY: 0 }}
                              animate={{
                                scaleY: hoveredCommand === command.id || expandedCommand === command.id ? 1 : 0,
                              }}
                              transition={{ duration: 0.2 }}
                            ></motion.div>

                            {/* Expand indicator */}
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                              <ArrowUpRight
                                size={14}
                                className={`text-gray-600 transition-transform ${
                                  expandedCommand === command.id ? "rotate-180" : "rotate-0"
                                }`}
                              />
                            </div>
                          </div>

                          {/* Expanded details */}
                          <AnimatePresence>
                            {expandedCommand === command.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div
                                  className={`p-4 bg-${getCategoryColor(activeCategory)}-900/5 border-t border-gray-800/30`}
                                >
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Usage */}
                                    <div>
                                      <h3 className="text-xs font-medium text-gray-400 mb-2">Usage</h3>
                                      <div className="bg-black/50 rounded p-2 font-mono text-xs text-gray-300">
                                        {command.usage}
                                      </div>
                                    </div>

                                    {/* Aliases */}
                                    <div>
                                      <h3 className="text-xs font-medium text-gray-400 mb-2">Aliases</h3>
                                      <div className="flex flex-wrap gap-1.5">
                                        {command.aliases.map((alias, i) => (
                                          <span
                                            key={i}
                                            className="px-1.5 py-0.5 bg-gray-900/80 text-gray-400 text-xs rounded-sm font-mono"
                                          >
                                            {alias}
                                          </span>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Examples */}
                                    <div className="md:col-span-2">
                                      <h3 className="text-xs font-medium text-gray-400 mb-2">Examples</h3>
                                      <div className="space-y-1">
                                        {command.examples.map((example, i) => (
                                          <div
                                            key={i}
                                            className="bg-black/50 rounded p-2 font-mono text-xs text-gray-300 flex justify-between items-center"
                                          >
                                            <span>{example}</span>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-5 w-5 text-gray-500 hover:text-gray-300"
                                              onClick={(e) => {
                                                e.stopPropagation()
                                                navigator.clipboard.writeText(example)
                                              }}
                                            >
                                              <Copy size={12} />
                                            </Button>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Additional info */}
                                    <div className="md:col-span-2 flex items-center justify-between text-xs text-gray-500">
                                      <span>Cooldown: {command.cooldown}</span>
                                      <span>Category: {command.category}</span>
                                    </div>

                                    {/* Command statistics */}
                                    <div className="md:col-span-2 mt-3 pt-3 border-t border-gray-800/30">
                                      <h3 className="text-xs font-medium text-gray-400 mb-2 flex items-center">
                                        <BarChart2 size={12} className="mr-1" /> Command Statistics
                                      </h3>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <div className="text-xs text-gray-500 mb-1">Usage Count</div>
                                          <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                                            <div
                                              className={`h-full bg-${getCategoryColor(activeCategory)}-500/70`}
                                              style={{
                                                width: `${Math.min(100, (commandStats[command.id]?.uses || 0) / 10)}%`,
                                              }}
                                            ></div>
                                          </div>
                                          <div className="text-xs text-gray-400 mt-1">
                                            {commandStats[command.id]?.uses || 0} uses
                                          </div>
                                        </div>
                                        <div>
                                          <div className="text-xs text-gray-500 mb-1">Success Rate</div>
                                          <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                                            <div
                                              className={`h-full ${
                                                (commandStats[command.id]?.success || 0) > 80
                                                  ? "bg-green-500/70"
                                                  : (commandStats[command.id]?.success || 0) > 50
                                                    ? "bg-yellow-500/70"
                                                    : "bg-red-500/70"
                                              }`}
                                              style={{ width: `${commandStats[command.id]?.success || 0}%` }}
                                            ></div>
                                          </div>
                                          <div className="text-xs text-gray-400 mt-1">
                                            {commandStats[command.id]?.success || 0}% success
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex justify-end mt-2">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-7 text-xs text-gray-500 hover:text-gray-300"
                                          onClick={(e) => shareCommand(command.id, e)}
                                        >
                                          <Share2 size={12} className="mr-1" /> Share Command
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-gray-500 mb-3"
                      >
                        <Search size={36} />
                      </motion.div>
                      <h3 className="text-lg font-medium text-gray-400 mb-1.5">No commands found</h3>
                      <p className="text-gray-600 text-sm">Try adjusting your search or category filter</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Command count and info */}
              <div className="mt-4 flex justify-between items-center text-xs text-gray-500">
                <div>
                  Showing {filteredCommands.length} of {allCommands.length} commands
                </div>
                <div className="flex items-center">
                  <span className="mr-1">Click on a command for details</span>
                  <ArrowUpRight size={12} />
                </div>
              </div>
            </div>
          </div>

          {/* Keyboard shortcuts modal */}
          {showKeyboardShortcuts && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-gray-900/90 border border-gray-800 rounded-lg max-w-md w-full p-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-medium text-gray-300 flex items-center">
                    <Keyboard size={18} className="mr-2" /> Keyboard Shortcuts
                  </h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-500 hover:text-gray-300"
                    onClick={() => setShowKeyboardShortcuts(false)}
                  >
                    <X size={18} />
                  </Button>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400">Search commands</span>
                    <div className="flex gap-1">
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">Ctrl</kbd>
                      <span className="text-gray-600">+</span>
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">K</kbd>
                    </div>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400">Clear search / Close expanded</span>
                    <div className="flex gap-1">
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">Esc</kbd>
                    </div>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400">Toggle popular commands</span>
                    <div className="flex gap-1">
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">Shift</kbd>
                      <span className="text-gray-600">+</span>
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">P</kbd>
                    </div>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400">Show/hide shortcuts</span>
                    <div className="flex gap-1">
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">Shift</kbd>
                      <span className="text-gray-600">+</span>
                      <kbd className="px-2 py-1 bg-black text-gray-400 text-xs rounded">?</kbd>
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-center text-xs text-gray-500">
                  Press <kbd className="px-1 py-0.5 bg-black text-gray-400 text-xs rounded">Shift</kbd> +{" "}
                  <kbd className="px-1 py-0.5 bg-black text-gray-400 text-xs rounded">?</kbd> anytime to show this
                  dialog
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
