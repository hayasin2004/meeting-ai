'use client'

import React, { useEffect, useState } from 'react'

interface Shape {
    id: number
    type: 'circle' | 'square' | 'triangle' | 'squiggle'
    top: number
    left: number
    size: number
    rotation: number
    color: string
    opacity: number
    delay: number
    duration: number
}

const COLORS = [
    'var(--accent-cyan)',
    'var(--accent-magenta)',
    'var(--accent-lime)',
    'var(--accent-purple)',
    'var(--accent-yellow)',
]

export function BackgroundDecorations() {
    const [shapes, setShapes] = useState<Shape[]>([])

    useEffect(() => {
        // Generate random shapes only on client-side to avoid hydration mismatch
        const newShapes: Shape[] = Array.from({ length: 15 }).map((_, i) => ({
            id: i,
            type: ['circle', 'square', 'triangle', 'squiggle'][Math.floor(Math.random() * 4)] as Shape['type'],
            top: Math.random() * 100,
            left: Math.random() * 100,
            size: 20 + Math.random() * 100, // 20px - 120px
            rotation: Math.random() * 360,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            opacity: 0.05 + Math.random() * 0.1, // 0.05 - 0.15 (very subtle)
            delay: Math.random() * 5,
            duration: 10 + Math.random() * 20, // 10s - 30s float
        }))
        setShapes(newShapes)
    }, [])

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
        }}>
            {shapes.map((shape) => (
                <div
                    key={shape.id}
                    style={{
                        position: 'absolute',
                        top: `${shape.top}%`,
                        left: `${shape.left}%`,
                        width: `${shape.size}px`,
                        height: `${shape.size}px`,
                        transform: `translate(-50%, -50%) rotate(${shape.rotation}deg)`,
                        opacity: shape.opacity,
                        color: shape.color,
                        animation: `float ${shape.duration}s ease-in-out infinite alternate ${shape.delay}s`,
                    }}
                >
                    <ShapeIcon type={shape.type} />
                </div>
            ))}
            <style jsx>{`
                @keyframes float {
                    0% { transform: translate(-50%, -50%) rotate(0deg) translateY(0); }
                    100% { transform: translate(-50%, -50%) rotate(10deg) translateY(-20px); }
                }
            `}</style>
        </div>
    )
}

function ShapeIcon({ type }: { type: Shape['type'] }) {
    switch (type) {
        case 'circle':
            return (
                <svg viewBox="0 0 100 100" fill="currentColor" width="100%" height="100%">
                    <circle cx="50" cy="50" r="50" />
                </svg>
            )
        case 'square':
            return (
                <svg viewBox="0 0 100 100" fill="currentColor" width="100%" height="100%">
                    <rect x="0" y="0" width="100" height="100" rx="10" />
                </svg>
            )
        case 'triangle':
            return (
                <svg viewBox="0 0 100 100" fill="currentColor" width="100%" height="100%">
                    <polygon points="50,0 100,100 0,100" />
                </svg>
            )
        case 'squiggle':
            return (
                <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" width="100%" height="100%">
                    <path d="M10,50 Q30,10 50,50 T90,50" />
                </svg>
            )
        default:
            return null
    }
}
