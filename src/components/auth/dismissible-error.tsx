'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

export function DismissibleError({ error }: { error: string }) {
    const [isVisible, setIsVisible] = useState(true)

    useEffect(() => {
        // Clear the error from the URL so it doesn't persist on reload
        const url = new URL(window.location.href)
        if (url.searchParams.has('error')) {
            url.searchParams.delete('error')
            window.history.replaceState({}, '', url.toString())
        }
    }, [])

    if (!isVisible || !error) return null

    return (
        <div className="relative p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md pr-8">
            {error}
            <button
                onClick={() => setIsVisible(false)}
                className="absolute top-2 right-2 text-red-400 hover:text-red-600 focus:outline-none"
                aria-label="Close error"
            >
                <X size={16} />
            </button>
        </div>
    )
}
