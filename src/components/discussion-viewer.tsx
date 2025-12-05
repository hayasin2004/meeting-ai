'use client'

import { cn } from '@/lib/utils'
import { Bot, Sparkles, User, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export type VerificationIssue = {
    index: number
    reason: string
}

export type VerificationResult = {
    score: 'High' | 'Medium' | 'Low'
    issues: VerificationIssue[]
}

interface DiscussionViewerProps {
    content: string
    verification?: VerificationResult | null
}

type Message = {
    speaker: string
    content: string
    type?: 'speech' | 'summary'
}

export function DiscussionViewer({ content, verification }: DiscussionViewerProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [isParsed, setIsParsed] = useState(false)

    useEffect(() => {
        let parsedMessages: Message[] = []
        let foundJson = false

        try {
            // Try to find JSON array
            const jsonMatch = content.match(/\[[\s\S]*\]/)
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0])
                if (Array.isArray(parsed)) {
                    parsedMessages = parsed
                    foundJson = true
                }
            }
        } catch (e) {
            // Not JSON
        }

        if (!foundJson) {
            // Fallback: Legacy plain text parsing
            const lines = content.split('\n').filter(line => line.trim() !== '')
            let currentMessage: Message | null = null
            // Regex match "Name: Content"
            const speechPattern = /^([^:「]+)(?:[:「])\s*(.*)/

            for (const line of lines) {
                if (line.includes('会議のまとめ') || line.includes('統一見解') || line.startsWith('議題「')) {
                    if (currentMessage) {
                        parsedMessages.push(currentMessage)
                        currentMessage = null
                    }
                    parsedMessages.push({
                        speaker: 'Summary',
                        content: line,
                        type: 'summary'
                    })
                    continue
                }

                const match = line.match(speechPattern)
                if (match) {
                    if (currentMessage) {
                        parsedMessages.push(currentMessage)
                    }
                    // Clean ** artifacts
                    const speakerName = match[1].replace(/\*\*/g, '').trim()
                    let contentText = match[2].replace(/\*\*/g, '').trim()

                    if (line.includes('「') && contentText.endsWith('」')) {
                        contentText = contentText.slice(0, -1)
                    }
                    if (contentText.endsWith('"') && line.includes(': "')) {
                        contentText = contentText.slice(0, -1)
                    }

                    currentMessage = {
                        speaker: speakerName,
                        content: contentText,
                        type: 'speech'
                    }
                } else {
                    if (currentMessage) {
                        currentMessage.content += '\n' + line.replace(/\*\*/g, '').trim()
                    } else if (parsedMessages.length > 0 && parsedMessages[parsedMessages.length - 1].type === 'summary') {
                        parsedMessages[parsedMessages.length - 1].content += '\n' + line.trim()
                    }
                }
            }
            if (currentMessage) {
                parsedMessages.push(currentMessage)
            }
        }

        if (parsedMessages.length > 0) {
            setMessages(parsedMessages)
            setIsParsed(true)
        }
    }, [content])


    if (!isParsed) {
        return (
            <div className="prose dark:prose-invert max-w-none text-sm p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <ReactMarkdown>{content}</ReactMarkdown>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {verification && (
                <div className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">信頼性スコア:</span>
                        <Badge variant={verification.score === 'High' ? 'default' : verification.score === 'Medium' ? 'secondary' : 'destructive'}
                            className={cn(
                                verification.score === 'High' ? 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400' :
                                    verification.score === 'Medium' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                        'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400'
                            )}
                        >
                            {verification.score === 'High' ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertTriangle className="w-3 h-3 mr-1" />}
                            {verification.score}
                        </Badge>
                    </div>
                    {verification.issues.length > 0 && (
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Info className="w-4 h-4" />
                            {verification.issues.length} 件の懸念点が検出されました
                        </div>
                    )}
                </div>
            )}

            {messages.map((msg, index) => {
                const isSummary = msg.speaker === 'Summary' || msg.speaker === 'System' || msg.type === 'summary' || msg.speaker === 'まとめ'

                if (isSummary) {
                    return (
                        <div key={index} className="bg-primary/5 border border-primary/20 rounded-lg p-6">
                            <div className="flex items-center gap-2 mb-3 text-primary font-semibold">
                                <Sparkles className="w-5 h-5" />
                                <span>{msg.speaker}</span>
                            </div>
                            <div className="prose dark:prose-invert max-w-none text-sm">
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                        </div>
                    )
                }

                return (
                    <div key={index} className="flex gap-4 group">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                            <Bot className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                        </div>
                        <div className="flex-1 space-y-1 max-w-[85%]">
                            <div className="font-semibold text-sm ml-1 text-gray-700 dark:text-gray-300">{msg.speaker}</div>
                            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-none p-4 text-sm leading-relaxed shadow-sm">
                                <div className="prose dark:prose-invert max-w-none">
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                            </div>
                            {verification?.issues.find(i => i.index === index) && (
                                <Alert variant="destructive" className="mt-2 py-2">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle className="text-xs font-semibold">Verification Alert</AlertTitle>
                                    <AlertDescription className="text-xs">
                                        {verification.issues.find(i => i.index === index)?.reason}
                                    </AlertDescription>
                                </Alert>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
