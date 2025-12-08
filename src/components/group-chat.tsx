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
    const supabase = createClient();

    useEffect(() => {
        // Initial fetch
        getGroupMessages(groupId).then((initialMessages: any) => {
            setMessages(initialMessages);
            scrollToBottom();
        });

        // Realtime subscription
        // Note: Prisma doesn't natively support Realtime via Postgres triggers unless Pulse is used or Supabase Realtime is configured on the table.
        // If using Supabase as the DB, we can listen to the 'Message' table changes.
        // BUT: Prisma table names are often capitalized or mapped.
        // Assuming table name is "Message" (or "Message" in quotes) in Postgres.

        // However, since we are using Prisma for writes, Supabase Realtime won't automatically trigger 
        // unless Replica Identity is set and we listen to Postgres changes directly.
        // Alternatively, we can use Supabase client for insert in the server action if we want easier setup,
        // OR just rely on standard Postgres CDC.

        // For this implementation, we assume Supabase Realtime is enabled for the "Message" table.
        // You might need to enable Replication on the "Message" table in Supabase Dashboard -> Database -> Replication.

        const channel = supabase
            .channel(`group-chat:${groupId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'Message',
                    filter: `groupId=eq.${groupId}`,
                },
                async (payload) => {
                    // Payload new record doesn't have sender details, so we might append blindly or fetch
                    // For simplicity, we can fetch the sender details, OR if we just want content, use it.
                    // Or optimistically update our own messages.
                    // Let's refetch the latest message or handle it carefully.
                    // Actually, sender info is missing in standard payload.

                    // Workaround: We will just refetch all (or latest) for simplicity in this MVP
                    // Or better: Server action returns the message with sender, we add it optimistically.
                    // But for *other* users, we need to know who sent it.
                    // We'll refetch just the one message via an action or simpler: 
                    // Re-fetch all or just live with "Unknown" for a second.

                    const newMsg = payload.new as any;
                    // Ideally fetch the single message with sender from server
                    // For now, let's just refresh the list (a bit heavy but safe)
                    const updated = await getGroupMessages(groupId);
                    setMessages(updated as any);
                    scrollToBottom();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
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

        // Optimistic update could go here

        startTransition(async () => {
            const result = await sendMessage(formData);
            if (result.success && result.message) {
                // We rely on subscription for updates, but for our own message,
                // we might want to add it immediately if subscription is slow?
                // Duplication risk if subscription also fires.
                // Let's just wait for subscription/refetch.
                scrollToBottom();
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
