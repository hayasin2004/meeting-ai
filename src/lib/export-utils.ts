import pptxgen from 'pptxgenjs'

export interface Slide {
    type?: 'title' | 'content' | 'split' | 'quote' | 'stat'
    title: string
    subtitle?: string
    bullets?: string[]
    content?: string
    leftTitle?: string
    left?: string[]
    rightTitle?: string
    right?: string[]
    statValue?: string
}

// Neo-Brutalist Color Palette from Design System
const NEO_COLORS = {
    ink: '121212',       // Almost Black
    bg: 'F4F4F0',        // Warm Grey/Cream
    surface: 'FFFFFF',   // Pure White
    lime: 'D4FF00',      // Accents
    purple: 'A855F7',
    cyan: '06B6D4',
    magenta: 'FF00FF',
    gray: 'E5E7EB'
}

const FONTS = {
    heading: 'Arial Black',
    body: 'Meiryo', // Good for Japanese
    mono: 'Courier New'
}

export const exportToPPTX = async (slides: Slide[], meetingTitle: string) => {
    const pres = new pptxgen()

    // 1. Define Layout / Master Slide
    // We can't easily do a "Master" in the same way as templates, but we can define a function to apply the base style
    // function applyBaseStyle(slide: pptxgen.Slide) {
    //     slide.background = { color: NEO_COLORS.bg }

    //     // Add purely decorative background dots/grid if distinct enough, else keep clean
    //     // For performance, let's stick to a clean background with strong borders on content
    // }

    // Using defineSlideMaster for consistent footer/bg
    pres.defineSlideMaster({
        title: 'NEO_MASTER',
        background: { color: NEO_COLORS.bg },
        slideNumber: { x: '92%', y: '92%', w: '6%', h: '5%', align: 'center', valign: 'middle', color: NEO_COLORS.surface, fontSize: 10, fontFace: FONTS.heading },
        objects: [
            // Page Number background box (since slideNumber only does text)
            {
                rect: { x: '92%', y: '92%', w: '6%', h: '5%', fill: { color: NEO_COLORS.ink } }
            },
            // Footer Meeting Title
            {
                text: {
                    text: meetingTitle,
                    options: { x: '5%', y: '93%', w: '80%', h: '4%', fontSize: 9, color: '6B7280', fontFace: FONTS.body }
                }
            }
        ]
    })

    // 2. Generators for specific Slide Types

    // --- Title Slide ---
    const titleSlideMeta = slides.find(s => s.type === 'title')
    const mainTitle = titleSlideMeta ? titleSlideMeta.title : meetingTitle
    const subtitle = titleSlideMeta?.subtitle || 'Meeting Summary'

    const titleSlide = pres.addSlide({ masterName: 'NEO_MASTER' })

    // Decorative abstract shapes for "Pop" feel
    titleSlide.addShape(pres.ShapeType.rect, {
        x: '55%', y: '15%', w: '40%', h: '60%',
        fill: { color: NEO_COLORS.lime },
        line: { color: NEO_COLORS.ink, width: 3 },
        shadow: { type: 'outer', angle: 45, blur: 0, offset: 10, color: NEO_COLORS.ink } // Hard shadow
    })

    // Main Title Block
    titleSlide.addShape(pres.ShapeType.rect, {
        x: '5%', y: '30%', w: '65%', h: '40%',
        fill: { color: NEO_COLORS.surface },
        line: { color: NEO_COLORS.ink, width: 4 },
        shadow: { type: 'outer', angle: 45, blur: 0, offset: 10, color: NEO_COLORS.ink }
    })

    titleSlide.addText(mainTitle, {
        x: '7%', y: '32%', w: '61%', h: '36%',
        fontSize: 44, bold: true, color: NEO_COLORS.ink, fontFace: FONTS.heading,
        align: 'left', valign: 'middle'
    })

    // Subtitle Badge - Background drawn via text shape below

    // Subtitle Text
    // Re-draw subtitle properly with background
    titleSlide.addText(subtitle, {
        shape: pres.ShapeType.rect,
        x: '5%', y: '73%', w: '50%', h: 0.8,
        fill: { color: NEO_COLORS.cyan },
        line: { color: NEO_COLORS.ink, width: 2 },
        color: NEO_COLORS.ink, fontSize: 18, fontFace: FONTS.heading, align: 'center'
    })


    // --- Processing Other Slides ---
    slides.forEach((slide) => {
        if (slide.type === 'title') return;

        const pptSlide = pres.addSlide({ masterName: 'NEO_MASTER' })

        // Common Header for content slides (excluding specific layouts that handle their own titles)
        // Quote slides use title as author, so we skip the standard header
        if (slide.type !== 'quote' && slide.type !== 'stat') {
            // "Tab" style header
            pptSlide.addShape(pres.ShapeType.rect, {
                x: '5%', y: '5%', w: '40%', h: '10%',
                fill: { color: NEO_COLORS.ink },
                line: { color: NEO_COLORS.ink, width: 0 }
            })
            pptSlide.addText(slide.title, {
                x: '5%', y: '5%', w: '40%', h: '10%',
                fontSize: 20, color: NEO_COLORS.lime, fontFace: FONTS.heading,
                align: 'center', valign: 'middle'
            })
        }

        // Content Area Container (The "Neo Card")
        const cardX = '5%'
        const cardY = '18%'
        const cardW = '90%'
        const cardH = '70%'

        // Draw card background for non-full-bleed layouts
        if (slide.type !== 'stat') {
            pptSlide.addShape(pres.ShapeType.rect, {
                x: cardX, y: cardY, w: cardW, h: cardH,
                fill: { color: NEO_COLORS.surface },
                line: { color: NEO_COLORS.ink, width: 2 },
                shadow: { type: 'outer', angle: 45, blur: 0, offset: 6, color: NEO_COLORS.ink } // Consistent hard shadow
            })
        }

        if (slide.type === 'split') {
            // Split Layout
            const colW = '42%'
            const leftX = '8%'
            const rightX = '52%'

            // Vertical Divider
            pptSlide.addShape(pres.ShapeType.line, {
                x: '50%', y: '25%', w: 0, h: '55%',
                line: { color: NEO_COLORS.gray, width: 1, dashType: 'dash' }
            })

            // Left Header
            pptSlide.addText(slide.leftTitle || 'Option A', {
                x: leftX, y: '22%', w: colW, h: 0.5,
                fontSize: 18, bold: true, color: NEO_COLORS.ink, fontFace: FONTS.heading
            })
            // Left Content
            if (slide.left && slide.left.length > 0) {
                const bullets = slide.left.map(b => ({ text: b, options: { bullet: { code: '2022' } } }))
                pptSlide.addText(bullets, {
                    x: leftX, y: '28%', w: colW, h: '55%',
                    fontSize: 14, color: NEO_COLORS.ink, fontFace: FONTS.body, lineSpacing: 24, valign: 'top'
                })
            }

            // Right Header
            pptSlide.addText(slide.rightTitle || 'Option B', {
                x: rightX, y: '22%', w: colW, h: 0.5,
                fontSize: 18, bold: true, color: NEO_COLORS.ink, fontFace: FONTS.heading
            })
            // Right Content
            if (slide.right && slide.right.length > 0) {
                const bullets = slide.right.map(b => ({ text: b, options: { bullet: { code: '2022' } } }))
                pptSlide.addText(bullets, {
                    x: rightX, y: '28%', w: colW, h: '55%',
                    fontSize: 14, color: NEO_COLORS.ink, fontFace: FONTS.body, lineSpacing: 24, valign: 'top'
                })
            }

        } else if (slide.type === 'stat') {
            // Stat Layout - Big Impact
            // Card container specific for Stat (centered?)
            pptSlide.addShape(pres.ShapeType.rect, {
                x: cardX, y: cardY, w: cardW, h: cardH,
                fill: { color: NEO_COLORS.surface },
                line: { color: NEO_COLORS.ink, width: 2 },
                shadow: { type: 'outer', angle: 45, blur: 0, offset: 6, color: NEO_COLORS.ink }
            })

            // Background Accent Shape inside the card
            pptSlide.addShape(pres.ShapeType.ellipse, {
                x: '35%', y: '30%', w: '30%', h: '45%',
                fill: { color: NEO_COLORS.purple },
                line: { color: 'none' }
            })

            // Value
            pptSlide.addText(slide.content || slide.statValue || '', {
                x: '10%', y: '25%', w: '80%', h: '30%',
                fontSize: 80, align: 'center', bold: true, color: NEO_COLORS.surface, fontFace: FONTS.heading,
                shadow: { type: 'outer', blur: 0, offset: 4, color: NEO_COLORS.ink }
            })

            // Title (Label) - This matches Web UI "slide.title" as the main label under the value
            pptSlide.addText(slide.title || '', {
                x: '10%', y: '55%', w: '80%', h: '10%',
                fontSize: 24, align: 'center', color: NEO_COLORS.ink, bold: true, fontFace: FONTS.body
            })

            // Subtitle
            if (slide.subtitle) {
                pptSlide.addText(slide.subtitle, {
                    x: '10%', y: '65%', w: '80%', h: '10%',
                    fontSize: 18, align: 'center', color: '#666666', fontFace: FONTS.body
                })
            }

        } else if (slide.type === 'quote') {
            // Quote Layout
            pptSlide.addText('“', {
                x: '8%', y: '20%', w: '10%', h: '10%',
                fontSize: 80, color: NEO_COLORS.magenta, fontFace: 'Georgia',
            })

            pptSlide.addText(slide.content || '', {
                x: '15%', y: '30%', w: '70%', h: '40%',
                fontSize: 24, align: 'center', italic: true, color: NEO_COLORS.ink, fontFace: FONTS.body
            })

            pptSlide.addText('”', {
                x: '82%', y: '60%', w: '10%', h: '10%',
                fontSize: 80, color: NEO_COLORS.magenta, fontFace: 'Georgia', align: 'right'
            })

            // Author (Title)
            pptSlide.addText(`— ${slide.title}`, {
                x: '20%', y: '75%', w: '60%', h: '10%',
                fontSize: 18, align: 'center', color: NEO_COLORS.ink, bold: true, fontFace: FONTS.body
            })

        } else {
            // Generic Content (Bullets)
            if (slide.bullets && slide.bullets.length > 0) {
                const bullets = slide.bullets.map(b => ({ text: b, options: { bullet: { code: '25AA', color: NEO_COLORS.purple } } })) // Square bullet
                pptSlide.addText(bullets, {
                    x: '8%', y: '22%', w: '84%', h: '62%',
                    fontSize: 18, color: NEO_COLORS.ink, lineSpacing: 32, valign: 'top', fontFace: FONTS.body
                })
            }
            if (slide.content) {
                pptSlide.addText(slide.content, {
                    x: '8%', y: '22%', w: '84%', h: '62%',
                    fontSize: 18, color: NEO_COLORS.ink, fontFace: FONTS.body, valign: 'top'
                })
            }
        }
    })

    await pres.writeFile({ fileName: `Meeting-Presentation-${new Date().toISOString().split('T')[0]}.pptx` })
}
