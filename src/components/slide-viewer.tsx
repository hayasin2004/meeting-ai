'use client'

import React from 'react'

import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, Presentation, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { exportToPPTX } from '@/lib/export-utils'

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
        <div className="relative bg-gray-900 rounded-xl overflow-hidden shadow-2xl aspect-[16/9] flex flex-col">
            <div className="overflow-hidden flex-1" ref={emblaRef}>
                <div className="flex h-full">
                    {slides.map((slide, index) => (
                        <div className="flex-[0_0_100%] min-w-0 h-full p-8 md:p-12 flex flex-col justify-center items-center text-center text-white bg-gradient-to-br from-indigo-900 to-purple-900 selection:bg-white/30" key={index}>
                            <div className="max-w-4xl w-full space-y-6 flex flex-col items-center">
                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-2 leading-tight drop-shadow-lg">
                                    {slide.title}
                                </h2>
                                {slide.bullets && slide.bullets.length > 0 && (
                                    <ul className="text-left space-y-3 text-lg md:text-xl list-disc pl-6 opacity-95 max-w-3xl w-full mx-auto">
                                        {slide.bullets.map((bullet, i) => (
                                            <li key={i} className="leading-relaxed drop-shadow-md">{bullet}</li>
                                        ))}
                                    </ul>
                                )}
                                {slide.content && (
                                    <p className="text-base md:text-lg opacity-90 mt-4 leading-relaxed max-w-2xl mx-auto drop-shadow-md">
                                        {slide.content}
                                    </p>
                                )}
                            </div>
                            <div className="absolute bottom-6 right-6 text-sm opacity-60 font-medium tracking-wider">
                                {index + 1} / {slides.length}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white hover:bg-white/10"
                onClick={scrollPrev}
            >
                <ChevronLeft className="w-8 h-8" />
            </Button>

            <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white hover:bg-white/10"
                onClick={scrollNext}
            >
                <ChevronRight className="w-8 h-8" />
            </Button>

            <Button
                variant="outline"
                size="sm"
                className="absolute top-4 right-4 bg-white/10 text-white border-white/20 hover:bg-white/20"
                onClick={() => exportToPPTX(slides, 'Meeting Presentation')}
            >
                <Download className="w-4 h-4 mr-2" />
                PPTX
            </Button>
        </div>
    )
}
