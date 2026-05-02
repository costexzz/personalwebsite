"use client"

import { useState } from "react"
import { motion } from "framer-motion"

interface Skill {
  name: string
  level: number
  color: string
}

export function SkillChart() {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null)

  const skills: Skill[] = [
    { name: "React", level: 90, color: "#61DAFB" },
    { name: "TypeScript", level: 85, color: "#3178C6" },
    { name: "Next.js", level: 80, color: "#FFFFFF" },
    { name: "Node.js", level: 75, color: "#539E43" },
    { name: "CSS/Tailwind", level: 85, color: "#38BDF8" },
    { name: "UI/UX Design", level: 70, color: "#FF61F6" },
    { name: "Three.js", level: 65, color: "#FFFFFF" },
    { name: "WebGL", level: 60, color: "#990000" },
  ]

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((skill) => (
          <motion.div
            key={skill.name}
            className="relative"
            onMouseEnter={() => setHoveredSkill(skill.name)}
            onMouseLeave={() => setHoveredSkill(null)}
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium text-gray-400">{skill.name}</span>
              <span className="text-xs font-medium text-gray-500">{skill.level}%</span>
            </div>
            <div className="w-full bg-gray-900 rounded-full h-2.5 mb-4">
              <motion.div
                className="h-2.5 rounded-full"
                style={{ backgroundColor: skill.color }}
                initial={{ width: 0 }}
                animate={{ width: `${skill.level}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            {hoveredSkill === skill.name && (
              <motion.div
                className="absolute -top-10 left-0 right-0 bg-black/80 backdrop-blur-sm text-center py-1 px-2 rounded text-xs text-gray-300"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                {getSkillDescription(skill.name)}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function getSkillDescription(skillName: string): string {
  const descriptions: Record<string, string> = {
    React: "Building complex, interactive UIs with React and its ecosystem",
    TypeScript: "Type-safe development with advanced TypeScript patterns",
    "Next.js": "Server-side rendering and static site generation with Next.js",
    "Node.js": "Backend development with Express and other Node.js frameworks",
    "CSS/Tailwind": "Responsive designs with modern CSS and Tailwind",
    "UI/UX Design": "Creating intuitive and beautiful user experiences",
    "Three.js": "3D graphics and animations for the web",
    WebGL: "Low-level graphics programming for high-performance visuals",
  }

  return descriptions[skillName] || "Expertise in this technology"
}
