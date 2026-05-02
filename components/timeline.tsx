"use client"

import { motion } from "framer-motion"

interface TimelineItem {
  year: string
  title: string
  description: string
  tags?: string[]
}

export function Timeline() {
  const items: TimelineItem[] = [
    {
      year: "2023",
      title: "Senior Developer",
      description: "Led development of cutting-edge web applications using Next.js and TypeScript.",
      tags: ["Next.js", "TypeScript", "Team Leadership"],
    },
    {
      year: "2021",
      title: "Frontend Developer",
      description: "Built responsive and accessible user interfaces for various clients.",
      tags: ["React", "CSS", "Accessibility"],
    },
    {
      year: "2019",
      title: "UI/UX Designer",
      description: "Created user-centered designs and prototypes for web and mobile applications.",
      tags: ["Figma", "User Research", "Prototyping"],
    },
    {
      year: "2017",
      title: "Computer Science Degree",
      description: "Graduated with honors, specializing in web technologies and interactive media.",
      tags: ["Education", "Computer Science"],
    },
  ]

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-0 md:left-1/2 h-full w-0.5 bg-gray-800 transform -translate-x-1/2"></div>

      <div className="space-y-12">
        {items.map((item, index) => (
          <motion.div
            key={index}
            className={`flex flex-col md:flex-row ${index % 2 === 0 ? "md:flex-row-reverse" : ""}`}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="md:w-1/2 p-4"></div>
            <div className="relative flex items-center justify-center md:justify-start md:w-0">
              <div className="h-4 w-4 rounded-full bg-gray-700 border-2 border-gray-600 z-10"></div>
            </div>
            <div className="md:w-1/2 p-4">
              <div className="bg-black/50 backdrop-blur-sm p-4 rounded-lg border border-gray-800">
                <div className="text-sm text-gray-500 mb-1">{item.year}</div>
                <h3 className="text-lg font-bold text-gray-300 mb-2">{item.title}</h3>
                <p className="text-gray-400 mb-3">{item.description}</p>
                {item.tags && (
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag, tagIndex) => (
                      <span key={tagIndex} className="px-2 py-1 bg-gray-900 text-gray-500 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
