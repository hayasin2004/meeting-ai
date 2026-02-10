'use client'

import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'
import { useTheme } from 'next-themes'
import styles from './meeting-widgets.module.css'

interface MermaidDiagramProps {
    code: string
}

export function MermaidDiagram({ code }: MermaidDiagramProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [svg, setSvg] = useState<string>('')
    const { resolvedTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!mounted) return

        const renderDiagram = async () => {
            if (containerRef.current && code) {
                try {
                    // Re-initialize mermaid with the correct theme
                    mermaid.initialize({
                        startOnLoad: false,
                        theme: resolvedTheme === 'dark' ? 'dark' : 'default',
                        securityLevel: 'loose',
                        fontFamily: 'inherit',
                        suppressErrorRendering: true, // デフォルトのエラー表示（爆弾アイコンなど）を抑制
                    })

                    // まず構文チェックを行う
                    // コメント除去などの前処理が必要な場合も考慮しつつ、まずはそのままparse
                    // parseが失敗するとエラーが投げられるためcatchブロックへ移動する
                    if (await mermaid.parse(code)) {
                        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`
                        const { svg } = await mermaid.render(id, code)
                        setSvg(svg)
                    } else {
                        throw new Error('Mermaid syntax validation failed')
                    }
                } catch (error) {
                    console.error('Mermaid render error:', error)
                    const errorMessage = error instanceof Error ? error.message : '不明なエラー'
                    const codePreview = code.substring(0, 200)
                    setSvg(`
                        <div style="color: var(--color-error, #ff4444); padding: 1rem; border: 2px solid var(--color-error, #ff4444); border-radius: 8px; background: var(--bg-secondary, #1a1a1a);">
                            <h4 style="margin: 0 0 0.5rem 0;">⚠️ 図解の生成に失敗しました</h4>
                            <p style="margin: 0 0 0.5rem 0; font-size: 0.9rem;">エラー: ${errorMessage}</p>
                            <details style="margin-top: 0.5rem;">
                                <summary style="cursor: pointer; font-size: 0.85rem;">コードを表示</summary>
                                <pre style="margin-top: 0.5rem; padding: 0.5rem; background: rgba(0,0,0,0.3); border-radius: 4px; overflow-x: auto; font-size: 0.75rem;">${codePreview}${code.length > 200 ? '...' : ''}</pre>
                            </details>
                            <p style="margin: 0.5rem 0 0 0; font-size: 0.8rem; opacity: 0.7;">ミーティングを再実行すると、新しい図解が生成されます。</p>
                        </div>
                    `)
                }
            }
        }

        renderDiagram()
    }, [code, resolvedTheme, mounted])

    return (
        <div
            ref={containerRef}
            className={styles.mermaidContainer}
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    )
}
