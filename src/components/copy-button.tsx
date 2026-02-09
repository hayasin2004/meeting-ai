'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import styles from './meeting-widgets.module.css'

export function CopyButton({ text }: { text: string }) {
    const [isCopied, setIsCopied] = useState(false)

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setIsCopied(true)
            setTimeout(() => setIsCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy text: ', err)
        }
    }

    return (
        <button
            className={styles.copyButton}
            onClick={copyToClipboard}
            aria-label="コピー"
        >
            {isCopied ? <Check size={16} /> : <Copy size={16} />}
        </button>
    )
}
