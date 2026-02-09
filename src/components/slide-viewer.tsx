'use client'

import React from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import NeoButton from '@/components/neo/NeoButton'
import { exportToPPTX } from '@/lib/export-utils'
import styles from './meeting-widgets.module.css'

interface Slide {
    title: string
    bullets: string[]
    content?: string
}

interface SlideViewerProps {
    slides: Slide[]
}

export function SlideViewer({ slides }: SlideViewerProps) {
    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false })

    const scrollPrev = React.useCallback(() => {
        if (emblaApi) emblaApi.scrollPrev()
    }, [emblaApi])

    const scrollNext = React.useCallback(() => {
        if (emblaApi) emblaApi.scrollNext()
    }, [emblaApi])

    return (
        <div className={styles.slideViewerContainer}>
            <div className={styles.slideViewport} ref={emblaRef}>
                <div className={styles.slideContainer}>
                    {slides.map((slide, index) => (
                        <div className={styles.slide} key={index}>
                            <div className={styles.slideContent}>
                                <h2 className={styles.slideTitle}>
                                    {slide.title}
                                </h2>
                                {slide.bullets && slide.bullets.length > 0 && (
                                    <ul className={styles.slideBullets}>
                                        {slide.bullets.map((bullet, i) => (
                                            <li key={i} className={styles.slideBullet}>{bullet}</li>
                                        ))}
                                    </ul>
                                )}
                                {slide.content && (
                                    <p className={styles.slideText}>
                                        {slide.content}
                                    </p>
                                )}
                            </div>
                            <div className={styles.slideNumber}>
                                {index + 1} / {slides.length}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <button
                className={`${styles.navButton} ${styles.prevButton}`}
                onClick={scrollPrev}
                aria-label="Previous slide"
            >
                <ChevronLeft size={32} />
            </button>

            <button
                className={`${styles.navButton} ${styles.nextButton}`}
                onClick={scrollNext}
                aria-label="Next slide"
            >
                <ChevronRight size={32} />
            </button>

            <div className={styles.downloadButton}>
                <NeoButton
                    variant="outline"
                    size="sm"
                    style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white', backgroundColor: 'rgba(255,255,255,0.1)' }}
                    onClick={() => exportToPPTX(slides, 'ミーティング・プレゼンテーション')}
                >
                    <Download size={16} style={{ marginRight: '0.5rem' }} />
                    PPTX
                </NeoButton>
            </div>
        </div>
    )
}
