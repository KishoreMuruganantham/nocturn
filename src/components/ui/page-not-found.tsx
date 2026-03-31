"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Home } from "lucide-react"

export default function NocturnNotFound() {
  return (
    <div className="w-full h-screen bg-[#0a0a0a] overflow-hidden flex justify-center items-center relative">
      <CircleAnimation />
      <MessageDisplay />
    </div>
  )
}

function MessageDisplay() {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="absolute flex flex-col justify-center items-center w-[90%] h-[90%] z-[100]">
      <div className={`flex flex-col items-center transition-opacity duration-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="text-lg md:text-xl font-medium text-amber-400/80 mb-2 tracking-widest uppercase">
          Page Not Found
        </div>
        <div className="text-[80px] md:text-[120px] font-extrabold leading-none bg-gradient-to-b from-amber-400 to-amber-600/50 bg-clip-text text-transparent">
          404
        </div>
        <div className="text-sm md:text-base max-w-md text-center text-neutral-400 mt-4 leading-relaxed">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </div>
        <div className="flex gap-4 mt-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 transition-all duration-300 text-sm font-medium hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 text-black hover:bg-amber-400 transition-all duration-300 text-sm font-semibold hover:scale-105"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  )
}

interface Circulo {
  x: number
  y: number
  size: number
}

function CircleAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const requestIdRef = useRef<number>(0)
  const timerRef = useRef(0)
  const circulosRef = useRef<Circulo[]>([])

  const initArr = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    circulosRef.current = []
    for (let i = 0; i < 300; i++) {
      const randomX = Math.floor(Math.random() * (canvas.width * 3 - canvas.width * 1.2 + 1)) + canvas.width * 1.2
      const randomY = Math.floor(Math.random() * (canvas.height - canvas.height * -0.2 + 1)) + canvas.height * -0.2
      const size = canvas.width / 1000
      circulosRef.current.push({ x: randomX, y: randomY, size })
    }
  }

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    timerRef.current++
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    const distanceX = canvas.width / 80
    const growthRate = canvas.width / 1000

    // Amber-tinted circles
    ctx.fillStyle = "rgba(245, 158, 11, 0.6)"
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    circulosRef.current.forEach((c) => {
      ctx.beginPath()
      if (timerRef.current < 65) {
        c.x -= distanceX
        c.size += growthRate
      }
      if (timerRef.current > 65 && timerRef.current < 500) {
        c.x -= distanceX * 0.02
        c.size += growthRate * 0.2
      }
      ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2)
      ctx.fill()
    })

    if (timerRef.current > 500) {
      if (requestIdRef.current) cancelAnimationFrame(requestIdRef.current)
      return
    }
    requestIdRef.current = requestAnimationFrame(draw)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    timerRef.current = 0
    initArr()
    draw()

    const handleResize = () => {
      if (!canvas) return
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      timerRef.current = 0
      if (requestIdRef.current) cancelAnimationFrame(requestIdRef.current)
      const ctx = canvas.getContext("2d")
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      initArr()
      draw()
    }

    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
      if (requestIdRef.current) cancelAnimationFrame(requestIdRef.current)
    }
  }, [])

  return <canvas ref={canvasRef} className="w-full h-full opacity-30" />
}
