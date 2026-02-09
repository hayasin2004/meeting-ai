'use client'

import { cn } from '@/lib/utils'
import { Bot, Sparkles, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { useState, useEffect } from 'react'
import styles from './discussion-viewer.module.css'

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
            <div className={styles.rawContainer}>
                <div className={styles.markdown}>
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </div>
        )
    }

    return (
        <div className={styles.container}>
            {verification && (
                <div className={styles.verificationCard}>
                    <div className={styles.verificationHeader}>
                        <span className={styles.verificationLabel}>信頼性スコア:</span>
                        <span className={`${styles.badge} ${styles[verification.score]}`}>
                            {verification.score === 'High' ? <CheckCircle size={14} style={{ marginRight: '4px' }} /> : <AlertTriangle size={14} style={{ marginRight: '4px' }} />}
                            {verification.score === 'High' ? '高' : verification.score === 'Medium' ? '中' : '低'}
                        </span>
                    </div>
                    {verification.issues.length > 0 && (
                        <div className={styles.issueCount}>
                            <Info size={16} />
                            {verification.issues.length} 件の懸念点が検出されました
                        </div>
                    )}
                </div>
            )}

            {messages.map((msg, index) => {
                const isSummary = msg.speaker === 'Summary' || msg.speaker === 'System' || msg.type === 'summary' || msg.speaker === 'まとめ'

                if (isSummary) {
                    return (
                        <div key={index} className={styles.summaryCard}>
                            <div className={styles.summarySpeaker}>
                                <Sparkles size={20} />
                                <span>{msg.speaker}</span>
                            </div>
                            <div className={styles.markdown}>
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                        </div>
                    )
                }

                return (
                    <div key={index} className={styles.messageRow}>
                        <div className={styles.avatar}>
                            <Bot size={24} color="#666" />
                        </div>
                        <div className={styles.messageContentWrapper}>
                            <div className={styles.speakerName}>{msg.speaker}</div>
                            <div className={styles.messageBubble}>
                                <div className={styles.markdown}>
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                            </div>
                            {verification?.issues.find(i => i.index === index) && (
                                <div className={styles.alert}>
                                    <div className={styles.alertTitle}>
                                        <AlertTriangle size={14} /> 検証アラート
                                    </div>
                                    <div className={styles.alertDescription}>
                                        {verification.issues.find(i => i.index === index)?.reason}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
