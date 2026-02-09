'use client'

import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

type DecorationProps = {
    className?: string
    style?: React.CSSProperties
    color?: string
    size?: number
}

export const Circle = ({ className, style, color = 'var(--accent-lime)', size = 24 }: DecorationProps) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={style}
    >
        <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="4" />
    </svg>
)

export const Triangle = ({ className, style, color = 'var(--accent-cyan)', size = 24 }: DecorationProps) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={style}
    >
        <path d="M12 4L20 20H4L12 4Z" stroke={color} strokeWidth="3" strokeLinejoin="round" />
    </svg>
)

export const Cross = ({ className, style, color = 'var(--accent-magenta)', size = 24 }: DecorationProps) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={style}
    >
        <path d="M6 6L18 18M6 18L18 6" stroke={color} strokeWidth="4" strokeLinecap="round" />
    </svg>
)

export const Squiggle = ({ className, style, color = 'var(--accent-orange)', size = 32 }: DecorationProps) => (
    <svg
        width={size}
        height={size / 2}
        viewBox="0 0 48 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={style}
    >
        <path
            d="M2 12C2 12 8 2 14 2C20 2 20 22 26 22C32 22 32 2 38 2C44 2 46 12 46 12"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
        />
    </svg>
)

export const Donut = ({ className, style, color = 'var(--accent-lime)', size = 24 }: DecorationProps) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={style}
    >
        <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="3" />
        <circle cx="12" cy="12" r="4" fill={color} />
    </svg>
)

export const PopDecorations = () => {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!containerRef.current) return

        const shapes = containerRef.current.children

        // Initial floating animation
        Array.from(shapes).forEach((shape) => {
            gsap.to(shape, {
                y: `random(-20, 20)`,
                x: `random(-20, 20)`,
                rotation: `random(-180, 180)`,
                duration: `random(2, 5)`,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            })
        })

        // Mouse Parallax Effect
        const handleMouseMove = (e: MouseEvent) => {
            const { clientX, clientY } = e
            const x = (clientX / window.innerWidth - 0.5) * 2 // -1 to 1
            const y = (clientY / window.innerHeight - 0.5) * 2 // -1 to 1

            Array.from(shapes).forEach((shape) => {
                const depth = parseFloat(shape.getAttribute('data-depth') || '0.2')
                gsap.to(shape, {
                    xPercent: x * 50 * depth,
                    yPercent: y * 50 * depth,
                    duration: 0.5,
                    ease: 'power1.out',
                    overwrite: 'auto' // Important to not conflict with floating animation
                })
            })
        }

        window.addEventListener('mousemove', handleMouseMove)

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
        }

    }, [])

    return (
        <div
            ref={containerRef}
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ zIndex: 0 }}
        >
            {/* Top Left Area */}
            <Circle style={{ position: 'absolute', top: '10%', left: '5%' }} size={48} color='#FF6B6B' data-depth="0.8" />
            <Squiggle style={{ position: 'absolute', top: '15%', left: '15%', transform: 'rotate(45deg)' }} size={64} color='#4ECDC4' data-depth="0.5" />

            {/* Top Right Area */}
            <Cross style={{ position: 'absolute', top: '12%', right: '8%' }} size={32} color='#FFE66D' data-depth="1.2" />
            <Triangle style={{ position: 'absolute', top: '25%', right: '15%', opacity: 0.6 }} size={56} color='#FF6B6B' data-depth="0.3" />

            {/* Bottom Left Area */}
            <Donut style={{ position: 'absolute', bottom: '20%', left: '8%' }} size={40} color='#1A535C' data-depth="0.6" />
            <Triangle style={{ position: 'absolute', bottom: '10%', left: '25%', opacity: 0.5 }} size={32} color='#4ECDC4' data-depth="0.2" />

            {/* Bottom Right Area */}
            <Squiggle style={{ position: 'absolute', bottom: '15%', right: '5%', transform: 'rotate(-30deg)' }} size={56} color='#FF6B6B' data-depth="1.0" />
            <Circle style={{ position: 'absolute', bottom: '30%', right: '20%', opacity: 0.7 }} size={24} color='#FFE66D' data-depth="0.4" />

            {/* Center Area (random scattered) */}
            <Cross style={{ position: 'absolute', top: '40%', left: '10%', opacity: 0.3 }} size={20} color='#1A535C' data-depth="0.1" />
            <Circle style={{ position: 'absolute', top: '60%', right: '10%', opacity: 0.3 }} size={20} color='#4ECDC4' data-depth="0.15" />

        </div>
    )
}
