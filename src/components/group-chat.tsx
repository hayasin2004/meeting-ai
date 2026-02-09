'use client';

import { getGroupMessages, sendMessage } from '@/actions/chat';
import { createClient } from '@/lib/supabase/client';
import NeoButton from '@/components/neo/NeoButton';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import styles from './group-chat.module.css';

type MessageWithSender = {
    id: string;
    content: string;
    createdAt: Date;
    sender: {
        name: string | null;
        email: string;
        userId: string;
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
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>グループチャット</h3>
            </div>
            <div className={styles.messageList}>
                {messages.length === 0 ? (
                    <div className={styles.emptyState}>
                        メッセージはまだありません。会話を始めましょう！
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`${styles.messageItem} ${msg.userId === currentUserId ? styles.own : styles.other}`}
                        >
                            <div className={styles.senderName}>
                                {msg.sender.name || '不明なユーザー'}
                            </div>
                            <div className={styles.messageBubble}>
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}
                <div ref={scrollRef} />
            </div>
            <div className={styles.footer}>
                <form onSubmit={handleSend} className={styles.inputForm}>
                    <input
                        className={styles.input}
                        placeholder="メッセージを入力..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        disabled={isPending}
                    />
                    <NeoButton type="submit" size="md" disabled={isPending || !inputValue.trim()} style={{ width: 'auto', padding: '0 1rem' }}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">送信</span>
                    </NeoButton>
                </form >
            </div >
        </div >
    );
}
