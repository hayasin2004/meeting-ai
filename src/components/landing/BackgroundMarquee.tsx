'use client'

import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

export const BackgroundMarquee = () => {
    const marqueeRef = useRef<HTMLDivElement>(null)
    const marqueeRef2 = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const duration = 20

        if (marqueeRef.current) {
            gsap.to(marqueeRef.current, {
                xPercent: -50,
                ease: 'none',
                duration: duration,
                repeat: -1,
            })
        }

        if (marqueeRef2.current) {
            gsap.to(marqueeRef2.current, {
                xPercent: -50,
                ease: 'none',
                duration: duration * 1.5,
                repeat: -1,
            })
        }
    }, [])

    const textStyle: React.CSSProperties = {
        fontSize: '12rem',
        fontWeight: 900,
        whiteSpace: 'nowrap',
        color: 'transparent',
        WebkitTextStroke: '2px rgba(0, 0, 0, 0.05)',
        textTransform: 'uppercase',
        fontFamily: 'var(--font-head)',
        lineHeight: 1,
    }

    const containerStyle: React.CSSProperties = {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        zIndex: 0,
        pointerEvents: 'none',
        userSelect: 'none',
    }

    return (
        <div style={containerStyle}>
            {/* First Line - Rotate -5deg */}
            <div
                style={{
                    position: 'absolute',
                    top: '20%',
                    left: '-10%',
                    width: '200%',
                    transform: 'rotate(-5deg)',
                    display: 'flex'
                }}
            >
                <div ref={marqueeRef} style={{ display: 'flex', gap: '4rem' }}>
                    <span style={textStyle}>Meeting AI</span>
                    <span style={textStyle}>Brainstorming</span>
                    <span style={textStyle}>Innovation</span>
                    <span style={textStyle}>Collaboration</span>
                    <span style={textStyle}>Meeting AI</span>
                    <span style={textStyle}>Brainstorming</span>
                    <span style={textStyle}>Innovation</span>
                    <span style={textStyle}>Collaboration</span>
                </div>
            </div>

            {/* Second Line - Rotate 3deg (Lower) */}
            <div
                style={{
                    position: 'absolute',
                    bottom: '10%',
                    left: '-10%',
                    width: '200%',
                    transform: 'rotate(3deg)',
                    display: 'flex',
                    opacity: 0.5
                }}
            >
                <div ref={marqueeRef2} style={{ display: 'flex', gap: '4rem' }}>
                    <span style={textStyle}>Future of Work</span>
                    <span style={textStyle}>Teamwork</span>
                    <span style={textStyle}>Ideas</span>
                    <span style={textStyle}>Future of Work</span>
                    <span style={textStyle}>Teamwork</span>
                    <span style={textStyle}>Ideas</span>
                </div>
            </div>
        </div>
    )
}
