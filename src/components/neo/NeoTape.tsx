'use client'

import React from 'react'

interface NeoTapeProps {
    color?: string
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
    className?: string
    style?: React.CSSProperties
}

export function NeoTape({
    color = 'rgba(255, 230, 230, 0.8)', // Default pinkish 
    position = 'top-left',
    className,
    style
}: NeoTapeProps) {

    // Position styles
    const getPositionStyle = () => {
        switch (position) {
            case 'top-left':
                return { top: '-12px', left: '-12px', transform: 'rotate(-45deg)' }
            case 'top-right':
                return { top: '-12px', right: '-12px', transform: 'rotate(45deg)' }
            case 'bottom-left':
                return { bottom: '-12px', left: '-12px', transform: 'rotate(45deg)' }
            case 'bottom-right':
                return { bottom: '-12px', right: '-12px', transform: 'rotate(-45deg)' }
            default:
                return {}
        }
    }

    return (
        <div
            className={className}
            style={{
                position: 'absolute',
                width: '100px',
                height: '30px',
                backgroundColor: color,
                opacity: 0.8,
                zIndex: 20,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                backdropFilter: 'blur(2px)',
                // Washi tape texture (noise) could be added here later
                maskImage: 'linear-gradient(90deg, transparent 0%, black 5%, black 95%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 5%, black 95%, transparent 100%)',
                ...getPositionStyle(),
                ...style, // Allow manual override
            }}
        />
    )
}
