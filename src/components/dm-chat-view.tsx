'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getDirectMessages, sendDirectMessage } from '@/app/actions/chat-actions'

interface DMChatViewProps {
    myProfileId: string
    otherProfile: {
        id: string
        name: string | null
        avatarUrl: string | null
    }
}

interface Message {
    id: string
    content: string
    senderId: string
    createdAt: Date
}

export function DMChatView({ myProfileId, otherProfile }: DMChatViewProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Poll for new messages every 5 seconds
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const msgs = await getDirectMessages(otherProfile.id)
                setMessages(msgs)
            } catch (error) {
                console.error("Failed to fetch messages", error)
            }
        }

        fetchMessages()
        fetchMessages()
        const interval = setInterval(fetchMessages, 1000)
        return () => clearInterval(interval)
    }, [otherProfile.id])

    // Scroll to bottom when messages change
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    async function handleSend(e: React.FormEvent) {
        e.preventDefault()
        if (!newMessage.trim()) return

        setLoading(true)
        try {
            await sendDirectMessage(otherProfile.id, newMessage)
            setNewMessage('')
            // Optimistic update or immediate fetch
            const msgs = await getDirectMessages(otherProfile.id)
            setMessages(msgs)
        } catch (error) {
            console.error(error)
            alert('メッセージの送信に失敗しました')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                        {otherProfile.avatarUrl ? (
                            <img src={otherProfile.avatarUrl} alt={otherProfile.name || 'User'} className="w-full h-full object-cover" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500 text-xs">
                                {otherProfile.name?.[0] || 'U'}
                            </div>
                        )}
                    </div>
                    <span>{otherProfile.name || 'User'}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4" ref={scrollRef}>
                <div className="space-y-4">
                    {messages.map((msg) => {
                        const isMe = msg.senderId === myProfileId
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] p-3 rounded-lg ${isMe ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                    <p>{msg.content}</p>
                                    <p className="text-[10px] opacity-70 mt-1">
                                        {new Date(msg.createdAt).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                    {messages.length === 0 && (
                        <p className="text-center text-muted-foreground mt-10">まだメッセージはありません。挨拶してみましょう！</p>
                    )}
                </div>
            </CardContent>
            <CardFooter className="border-t p-4">
                <form onSubmit={handleSend} className="flex w-full gap-2">
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="メッセージを入力..."
                        disabled={loading}
                    />
                    <Button type="submit" disabled={loading || !newMessage.trim()}>
                        {loading ? '送信中...' : '送信'}
                    </Button>
                </form>
            </CardFooter>
        </Card>
    )
}
