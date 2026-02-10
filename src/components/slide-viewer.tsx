'use client'

import React from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import NeoButton from '@/components/neo/NeoButton'
import { exportToPPTX, Slide } from '@/lib/export-utils'
import styles from './meeting-widgets.module.css'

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

    const renderSlideContent = (slide: Slide) => {
        switch (slide.type) {
            case 'title':
                return (
                    <div className={`${styles.slideContent} ${styles.slideContentTitle}`}>
                        <h2 className={styles.slideTitle}>{slide.title}</h2>
                        {slide.subtitle && <p className={styles.slideSubtitle}>{slide.subtitle}</p>}
                        {slide.content && <div className={styles.slideMeta}>{slide.content}</div>}
                    </div>
                )
            case 'split':
                return (
                    <div className={styles.slideContent}>
                        <h2 className={styles.slideTitle}>{slide.title}</h2>
                        <div className={styles.slideSplit}>
                            <div className={styles.splitColumn}>
                                <h3 className={styles.splitTitle}>{slide.leftTitle || 'A'}</h3>
                                {slide.left && (
                                    <ul className={styles.slideBullets}>
                                        {slide.left.map((item, i) => (
                                            <li key={i} className={styles.slideBullet}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className={styles.splitColumn}>
                                <h3 className={styles.splitTitle}>{slide.rightTitle || 'B'}</h3>
                                {slide.right && (
                                    <ul className={styles.slideBullets}>
                                        {slide.right.map((item, i) => (
                                            <li key={i} className={styles.slideBullet}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                )
            case 'quote':
                return (
                    <div className={styles.slideContent}>
                        <div className={styles.slideQuoteContainer}>
                            <blockquote className={styles.slideQuote}>
                                {slide.content}
                            </blockquote>
                            <p className={styles.slideSubtitle} style={{ marginTop: '2rem' }}>
                                — {slide.title}
                            </p>
                        </div>
                    </div>
                )
            case 'stat':
                return (
                    <div className={styles.slideContent}>
                        <div className={styles.slideStatContainer}>
                            <div className={styles.slideStatValue}>
                                {slide.content || slide.statValue}
                            </div>
                            <div className={styles.slideStatLabel}>
                                {slide.title}
                            </div>
                            {slide.subtitle && <p className={styles.slideSubtitle}>{slide.subtitle}</p>}
                        </div>
                    </div>
                )
            default: // 'content'
                return (
                    <div className={styles.slideContent}>
                        <h2 className={styles.slideTitle}>{slide.title}</h2>
                        {slide.bullets && slide.bullets.length > 0 && (
                            <ul className={styles.slideBullets}>
                                {slide.bullets.map((bullet, i) => (
                                    <li key={i} className={styles.slideBullet}>{bullet}</li>
                                ))}
                            </ul>
                        )}
                        {slide.content && (
                            <p className={styles.slideSubtitle} style={{ fontSize: '1.25rem' }}>
                                {slide.content}
                            </p>
                        )}
                    </div>
                )
        }
    }

    return (
        <div className={styles.slideViewerContainer}>
            <div className={styles.slideViewport} ref={emblaRef}>
                <div className={styles.slideContainer}>
                    {slides.map((slide, index) => (
                        <div className={styles.slide} key={index}>
                            {renderSlideContent(slide)}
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
                aria-label="Previous Slide"
            >
                <ChevronLeft size={32} />
            </button>

            <button
                className={`${styles.navButton} ${styles.nextButton}`}
                onClick={scrollNext}
                aria-label="Next Slide"
            >
                <ChevronRight size={32} />
            </button>

            <div className={styles.downloadButton}>
                <NeoButton
                    variant="outline"
                    size="sm"
                    style={{ borderColor: '#e5e7eb', color: '#374151', backgroundColor: 'white' }}
                    onClick={() => exportToPPTX(slides, 'Meeting Presentation')}
                >
                    <Download size={16} style={{ marginRight: '0.5rem' }} />
                    PPTX
                </NeoButton>
            </div>
        </div>
    )
}
