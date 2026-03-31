'use client'

import { useRef } from 'react'
import { motion, useInView, type Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TimelineContentProps {
  children: React.ReactNode
  animationNum: number
  timelineRef: React.RefObject<HTMLElement | null>
  customVariants?: Variants
  className?: string
  as?: 'div' | 'p' | 'span' | 'section' | 'article'
}

const motionMap = {
  div: motion.div,
  p: motion.p,
  span: motion.span,
  section: motion.section,
  article: motion.article,
}

export function TimelineContent({
  children,
  animationNum,
  timelineRef: _timelineRef,
  customVariants,
  className,
  as = 'div',
}: TimelineContentProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(elementRef, { once: true, amount: 0.2 })

  const MotionComponent = motionMap[as] || motion.div

  return (
    <MotionComponent
      ref={elementRef}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      custom={animationNum}
      variants={customVariants}
      className={cn(className)}
    >
      {children}
    </MotionComponent>
  )
}
