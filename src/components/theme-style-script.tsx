'use client'

import { useEffect } from 'react'

export function ThemeStyleScript() {
    useEffect(() => {
        const savedStyle = localStorage.getItem('app-style')
        if (savedStyle) {
            document.documentElement.setAttribute('data-theme', savedStyle)
        }
    }, [])

    return null
}
