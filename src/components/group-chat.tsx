'use client';

import { getGroupMessages, sendMessage } from '@/actions/chat';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
// import { ScrollArea } from '@/components/ui/scroll-area';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';

type MessageWithSender = {
    id: string;
    content: string;
    createdAt: Date;
    sender: {
        name: string | null;
        email: string;
        userId: string; // Assuming 'userId' is the field in Profile, or 'id' if it's the PK
    };
    userId: string;
};

export function GroupChat({ groupId, currentUserId }: { groupId: string, currentUserId: string }) {
    const [messages, setMessages] = useState<MessageWithSender[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isPending, startTransition] = useTransition();
    const scrollRef = useRef<HTMLDivElement>(null);
    const channelRef = useRef<any>(null); // Store channel ref
    const supabase = createClient();

    useEffect(() => {
        // Initial fetch
        getGroupMessages(groupId).then((initialMessages: any) => {
            setMessages(initialMessages);
            scrollToBottom();
        });

        // Realtime subscription using Broadcast
        // This is more reliable for client-to-client updates without complex DB replication setup
        const channel = supabase.channel(`group-chat:${groupId}`);
        channelRef.current = channel;

        channel
            .on(
                'broadcast',
                { event: 'new-message' },
                (payload) => {
                    const newMessage = payload.payload;
                    setMessages((prev) => {
                        // Prevent duplicates
                        if (prev.some(msg => msg.id === newMessage.id)) {
                            return prev;
                        }
                        return [...prev, newMessage];
                    });
                    scrollToBottom();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
            channelRef.current = null;
        };
    }, [groupId, supabase]);

    const scrollToBottom = () => {
        if (scrollRef.current) {
            // setTimeout to allow render to finish
            setTimeout(() => {
                scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    };

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim()) return;

        const content = inputValue;
        setInputValue(''); // Clear immediately

        const formData = new FormData();
        formData.append('content', content);
        formData.append('groupId', groupId);

        startTransition(async () => {
            const result = await sendMessage(formData);
            if (result.success && result.message) {
                // 1. Update own UI locally (optimistic-like)
                setMessages((prev) => {
                    if (prev.some(msg => msg.id === result.message.id)) return prev;
                    return [...prev, result.message as any];
                });
                scrollToBottom();

                // 2. Broadcast to others
                if (channelRef.current) {
                    await channelRef.current.send({
                        type: 'broadcast',
                        event: 'new-message',
                        payload: result.message,
                    });
                }
            } else if (!result.success) {
                alert('Failed: ' + result.error);
            }
        });
    };

    return (
        <Card className="flex flex-col h-[600px]">
            <CardHeader className="p-4 border-b">
                <CardTitle>Group Chat</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                        No messages yet. Start the conversation!
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${msg.userId === currentUserId ? 'items-end' : 'items-start'
                                }`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-semibold text-muted-foreground">
                                    {msg.sender.name || 'Unknown'}
                                </span>
                            </div>
                            <div
                                className={`rounded-lg p-3 max-w-[80%] text-sm ${msg.userId === currentUserId
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                    }`}
                            >
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}
                <div ref={scrollRef} />
            </CardContent>
            <CardFooter className="p-4">
                <form onSubmit={handleSend} className="flex w-full gap-2">
                    <Input
                        placeholder="Type a message..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        disabled={isPending}
                    />
                    <Button type="submit" size="icon" disabled={isPending || !inputValue.trim()}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </form >
            </CardFooter >
        </Card >
    );
}
