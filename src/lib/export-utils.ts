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

export const exportToPPTX = async (slides: Slide[], meetingTitle: string) => {
    const pres = new pptxgen()

    // Define colors
    const colors = {
        ink: '111827',
        bg: 'FFFFFF',
        accent: '9CA3AF', // Gray accent
        blue: '111827', // Ink/Dark Blue
        gray: 'F3F4F6'
    }

    // Common layout options
    const marginX = '5%'
    const contentW = '90%'

    // Title Slide (custom)
    const titleSlideMeta = slides.find(s => s.type === 'title')
    const mainTitle = titleSlideMeta ? titleSlideMeta.title : meetingTitle
    const subtitle = titleSlideMeta?.subtitle || 'Meeting Summary'

    const titleSlide = pres.addSlide()
    titleSlide.background = { color: colors.gray }

    // Add decorative border frame for title slide
    titleSlide.addShape(pres.ShapeType.rect, {
        x: '5%', y: '5%', w: '90%', h: '90%',
        line: { color: colors.ink, width: 3 },
        fill: { color: colors.bg }
    })

    titleSlide.addText(mainTitle, {
        x: '10%', y: '35%', w: '80%', h: 1.5,
        fontSize: 48, bold: true, align: 'center', color: colors.ink, fontFace: 'Meiryo'
    })
    titleSlide.addText(subtitle, {
        x: '10%', y: '55%', w: '80%', h: 1.0,
        fontSize: 24, align: 'center', color: '4B5563', fontFace: 'Meiryo'
    })

    // Content Slides
    slides.forEach((slide) => {
        if (slide.type === 'title') return; // Skip title slide

        const pptSlide = pres.addSlide()
        pptSlide.background = { color: colors.gray } // Background consistent with app

        // Card Container (White box with border)
        pptSlide.addShape(pres.ShapeType.rect, {
            x: '3%', y: '3%', w: '94%', h: '94%',
            fill: { color: colors.bg },
            line: { color: colors.ink, width: 2 },
            shadow: { type: 'outer', angle: 45, blur: 5, offset: 5, color: '000000', opacity: 0.1 }
        })

        // Header Line
        pptSlide.addShape(pres.ShapeType.line, {
            x: '5%', y: '16%', w: '90%', h: 0,
            line: { color: colors.ink, width: 1 }
        })

        // Common Title
        pptSlide.addText(slide.title, {
            x: '5%', y: '5%', w: '90%', h: 1.0,
            fontSize: 32, bold: true, color: colors.ink, fontFace: 'Meiryo', valign: 'middle'
        })

        // Handle Types
        if (slide.type === 'split') {
            const colY = 1.25 // inches
            const colH = 4.5

            // Vertical Divider
            pptSlide.addShape(pres.ShapeType.line, {
                x: '50%', y: '20%', w: 0, h: '70%',
                line: { color: 'E5E7EB', width: 1, dashType: 'dash' }
            })

            // Left Column
            pptSlide.addText(slide.leftTitle || 'Option A', {
                x: '5%', y: '18%', w: '42%', h: 0.5,
                fontSize: 20, bold: true, color: '4B5563', fontFace: 'Meiryo'
            })
            if (slide.left && slide.left.length > 0) {
                const leftBullets = slide.left.map(b => ({ text: b, options: { bullet: { code: '2022' } } }))
                pptSlide.addText(leftBullets, {
                    x: '5%', y: '25%', w: '42%', h: colH,
                    fontSize: 16, color: '374151', lineSpacing: 28, valign: 'top', fontFace: 'Meiryo'
                })
            }

            // Right Column
            pptSlide.addText(slide.rightTitle || 'Option B', {
                x: '53%', y: '18%', w: '42%', h: 0.5,
                fontSize: 20, bold: true, color: '4B5563', fontFace: 'Meiryo'
            })
            if (slide.right && slide.right.length > 0) {
                const rightBullets = slide.right.map(b => ({ text: b, options: { bullet: { code: '2022' } } }))
                pptSlide.addText(rightBullets, {
                    x: '53%', y: '25%', w: '42%', h: colH,
                    fontSize: 16, color: '374151', lineSpacing: 28, valign: 'top', fontFace: 'Meiryo'
                })
            }
        } else if (slide.type === 'quote') {
            pptSlide.addText(`"${slide.content || ''}"`, {
                x: '10%', y: '30%', w: '80%', h: 3.0,
                fontSize: 28, align: 'center', italic: true, color: '4B5563', fontFace: 'Meiryo'
            })
        } else if (slide.type === 'stat') {
            // Stat Value
            pptSlide.addText(slide.content || '', {
                x: '10%', y: '35%', w: '80%', h: 1.5,
                fontSize: 60, align: 'center', bold: true, color: colors.blue, fontFace: 'Meiryo'
            })
            // Stat Label
            pptSlide.addText(slide.subtitle || '', {
                x: '10%', y: '55%', w: '80%', h: 1.0,
                fontSize: 24, align: 'center', color: '6B7280', bold: true, fontFace: 'Meiryo'
            })
        } else {
            // Default Content
            if (slide.bullets && slide.bullets.length > 0) {
                const bulletText = slide.bullets.map(b => ({ text: b, options: { bullet: { code: '2022' } } }))
                pptSlide.addText(bulletText, {
                    x: '6%', y: '22%', w: '88%', h: 4.8,
                    fontSize: 20, color: '374151', lineSpacing: 36, valign: 'top', fontFace: 'Meiryo'
                })
            }
            if (slide.content) {
                pptSlide.addText(slide.content, {
                    x: '6%', y: '85%', w: '88%', h: 0.8,
                    fontSize: 14, color: '6B7280', italic: true, fontFace: 'Meiryo'
                })
            }
        }

        // Footer (Page Number)
        pptSlide.addText(`${slide.title} - Meeting Summary`, {
            x: '5%', y: '94%', w: '90%', h: 0.3,
            fontSize: 10, color: '9CA3AF', align: 'center', fontFace: 'Meiryo'
        })
    })

    await pres.writeFile({ fileName: `Meeting-Presentation-${new Date().toISOString().split('T')[0]}.pptx` })
}
