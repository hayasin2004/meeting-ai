'use client'

import React from 'react'

interface MarkerHighlightProps {
    children: React.ReactNode
    color?: string
    className?: string
}

export function MarkerHighlight({
    children,
    color = 'var(--accent-lime)', // Default lime 
    className
}: MarkerHighlightProps) {
    return (
        <span
            className={className}
            style={{
                position: 'relative',
                display: 'inline-block',
                zIndex: 1,
            }}
        >
            <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
            <span style={{
                position: 'absolute',
                bottom: '0.1em',
                left: '-0.2em',
                right: '-0.2em',
                height: '0.6em',
                backgroundColor: color,
                opacity: 0.6,
                transform: 'skewX(-10deg) rotate(-1deg)',
                zIndex: -1,
                borderRadius: '2px',
            }} />
        </span>
    )
}
