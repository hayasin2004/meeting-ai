'use client'

import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'

mermaid.initialize({
    startOnLoad: false,
    theme: 'default',
    securityLevel: 'loose',
})

interface MermaidDiagramProps {
    code: string
}

export function MermaidDiagram({ code }: MermaidDiagramProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [svg, setSvg] = useState<string>('')

    useEffect(() => {
        const renderDiagram = async () => {
            if (containerRef.current && code) {
                try {
                    const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`
                    const { svg } = await mermaid.render(id, code)
                    setSvg(svg)
                } catch (error) {
                    console.error('Mermaid render error:', error)
                    setSvg('<div class="text-red-500 text-sm">図解のレンダリングに失敗しました。</div>')
                }
            }
        }

        renderDiagram()
    }, [code])

    return (
        <div
            ref={containerRef}
            className="w-full overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700 flex justify-center"
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    )
}
