'use client'

import React, { useState, useEffect } from 'react'

import { Sparkles, Loader2, LayoutTemplate, Presentation, Image as ImageIcon, X } from 'lucide-react'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import { DiscussionViewer, VerificationResult } from '@/components/discussion-viewer'
import { saveDiscussionResult } from '@/app/meetings/actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { SlideViewer } from '@/components/slide-viewer'
import { ConsensusViewer } from '@/components/consensus-viewer'
import { MermaidDiagram } from '@/components/mermaid-diagram'
import { CopyButton } from '@/components/copy-button'
import { NeoDialog, NeoDialogContent, NeoDialogTrigger } from '@/components/neo/NeoDialog'
import { createClient } from '@/lib/supabase/client'
import styles from './meeting-widgets.module.css'

// types
interface MeetingContext {
    title: string
    format: string
    agendaItems: { content: string }[]
    participants: { name: string; role: string }[]
}

interface StreamingViewProps {
    meetingId: string
    initialResult: {
        content: string
        verification: VerificationResult | null
        visuals: any
        presentation: any
        multiModelResults: any
    } | null
    context: MeetingContext
    isOwner: boolean
    // Server Actions passed as props
    generateVisualsAction?: () => Promise<void>
    generatePresentationAction?: () => Promise<void>
    generateConsensusAction?: () => Promise<void>
}

export function StreamingDiscussionView({
    meetingId,
    initialResult,
    context,
    isOwner,
    generateVisualsAction,
    generatePresentationAction,
    generateConsensusAction
}: StreamingViewProps) {
    const router = useRouter()
    const [isStreaming, setIsStreaming] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [completion, setCompletion] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        // If I am the owner, I broadcast, I don't need to listen to myself (unless for debug)
        // If I am NOT the owner, I listen.

        // However, if the owner refreshes the page during streaming, they lose state.
        // Persistence of streaming state is complex, so we assume single session for now.

        const channel = supabase.channel(`meeting-stream:${meetingId}`)

        const subscription = channel
            .on(
                'broadcast',
                { event: 'chunk' },
                (payload) => {
                    if (!isStreaming) setIsStreaming(true)
                    setCompletion(prev => prev + payload.payload.chunk)
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [meetingId, supabase, isStreaming, isOwner])

    // Manual streaming implementation
    const handleStart = async () => {


        setIsStreaming(true)
        setIsLoading(true)
        setCompletion("")
        setError(null)

        const channel = supabase.channel(`meeting-stream:${meetingId}`)
        channel.subscribe()

        const prompt = `
        You are an AI simulating a meeting discussion.
        
        Meeting Context:
        Title: ${context.title}
        Format: ${context.format}
        Agenda: ${context.agendaItems.map((i) => i.content).join(', ')}
        Participants: ${context.participants.map((p) => `${p.name} (${p.role})`).join(', ')}

        Instructions:
        1. Simulate a realistic conversation between the participants based on the agenda.
        2. Format the output STRICTLY as a JSON array of objects.
        3. Do NOT include any markdown formatting (like \`\`\`json or \`\`\`).
        4. STAY IN CHARACTER. Do NOT refer to this as a "test", "simulation", or "AI generation". Treat it as a real meeting.
        5. The conversation MUST be in Japanese.
        6. Each object must have:
        - "speaker": Name of the participant.
        - "content": Their speech text.
        
        Example:
        [
          { "speaker": "Alice", "content": "こんにちは。" },
          { "speaker": "Bob", "content": "こんにちは、Alice。" }
        ]
        `

        try {
            const response = await fetch('/api/discussion', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            if (!response.body) {
                throw new Error('Response body is null');
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;
            let currentText = "";

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                if (value) {
                    const chunk = decoder.decode(value, { stream: true });
                    currentText += chunk;
                    setCompletion(prev => prev + chunk);

                    // Broadcast chunk
                    channel.send({
                        type: 'broadcast',
                        event: 'chunk',
                        payload: { chunk }
                    })
                }
            }

            // Finalize
            setIsLoading(false);

            // Save logic
            if (currentText.trim().length === 0) {
                const msg = "AIからの応答が空でした。";
                console.warn(msg);
                setError(msg);
                toast.error(msg);
                return;
            }

            try {
                await saveDiscussionResult(meetingId, currentText)
                toast.success('議論が完了し保存されました')
                setIsStreaming(false)
                router.refresh()
            } catch (e: any) {
                console.error('saveDiscussionResult failed', e);
                const msg = `保存に失敗しました: ${e.message}`;
                setError(msg);
                toast.error(msg);
                setIsStreaming(false)
            }

        } catch (e: any) {
            console.error('Streaming error:', e);
            const msg = `エラーが発生しました: ${e.message || '不明なエラー'}`;
            setError(msg);
            toast.error(msg);
            setIsStreaming(false)
            setIsLoading(false)
        }
    }

    const displayContent = isStreaming ? completion : (initialResult?.content || '')
    const hasContent = displayContent.length > 0

    return (
        <div className={styles.streamingContainer}>
            <div className={styles.streamingHeader}>
                <div className={styles.streamingTitleGroup}>
                    <Sparkles size={24} color="#9333ea" />
                    <h2 className={styles.streamingTitle}>ディスカッション</h2>
                </div>
                {/* DEBUG SECTION */}

                {hasContent && (
                    <CopyButton text={displayContent} />
                )}
            </div>

            {!hasContent && !isLoading ? (
                /* Empty State */
                <div className={styles.emptyStateCard}>
                    <div className={styles.emptyStateIcon}>
                        <Sparkles size={32} />
                    </div>
                    <div className={styles.emptyStateText}>
                        <h3 className={styles.emptyStateTitle}>ディスカッションを開始</h3>
                        <p className={styles.emptyStateDescription}>
                            議題と参加者を設定して、AIによる議論シミュレーションを開始しましょう。
                        </p>
                    </div>
                    <NeoButton
                        size="lg"
                        variant="primary"
                        onClick={handleStart}
                    >
                        <Sparkles size={16} style={{ marginRight: '8px' }} />
                        議論を開始する
                    </NeoButton>
                </div>
            ) : (
                /* Content State (Streaming or Static) */
                <div className={styles.streamingContainer}>
                    <DiscussionViewer
                        content={displayContent}
                        verification={!isStreaming && initialResult ? initialResult.verification : null}
                    />

                    {/* Action Buttons (Only show when NOT streaming and we have result) */}
                    {!isStreaming && initialResult && (
                        <div className={styles.actionButtons}>
                            <NeoButton variant="outline" size="md" onClick={handleStart}>
                                <Sparkles size={16} style={{ marginRight: '8px' }} />
                                再生成する
                            </NeoButton>
                            {generateVisualsAction && (
                                <form action={generateVisualsAction}>
                                    <NeoButton variant="primary" size="md">
                                        <LayoutTemplate size={16} style={{ marginRight: '8px' }} />
                                        資料・図解を生成
                                    </NeoButton>
                                </form>
                            )}
                            {generatePresentationAction && (
                                <form action={generatePresentationAction}>
                                    <NeoButton variant="secondary" size="md">
                                        <Presentation size={16} style={{ marginRight: '8px' }} />
                                        スライド生成
                                    </NeoButton>
                                </form>
                            )}
                            {generateConsensusAction && (
                                <form action={generateConsensusAction}>
                                    <NeoButton variant="outline" size="md">
                                        <Sparkles size={16} style={{ marginRight: '8px' }} />
                                        他モデルと合意形成
                                    </NeoButton>
                                </form>
                            )}
                        </div>
                    )}



                    {/* Show visual/presentation/consensus results only if static and present */}
                    {!isStreaming && initialResult && initialResult.presentation && (
                        <div style={{ marginTop: '2rem', marginBottom: '1rem' }}>
                            <NeoDialog>
                                <NeoDialogTrigger asChild>
                                    <button className={styles.presentationTrigger}>
                                        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.2)', transition: 'background-color 0.3s' }} />
                                        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                                            <Presentation size={48} color="rgba(255,255,255,0.8)" />
                                            <div className={styles.presentationTriggerTitle}>プレゼンテーションを表示</div>
                                            <p className={styles.presentationTriggerSubtitle}>クリックしてフルスクリーンで表示</p>
                                        </div>
                                    </button>
                                </NeoDialogTrigger>
                                <NeoDialogContent title="プレゼンテーションスライド" className={styles.dialogContent}>
                                    <div style={{ width: '100%', height: '100%' }}>
                                        <SlideViewer slides={initialResult.presentation.slides} />
                                    </div>
                                </NeoDialogContent>
                            </NeoDialog>
                        </div>
                    )}

                    {!isStreaming && initialResult && initialResult.visuals && (
                        <div className={styles.visualsGrid}>
                            {initialResult.visuals.mermaidCode && (
                                <NeoCard>
                                    <div className={styles.neoCardHeader}>
                                        <div className={styles.neoCardIcon}>
                                            <LayoutTemplate size={20} color="#6366f1" />
                                        </div>
                                        <div className={styles.neoCardTitleGroup}>
                                            <div className={styles.neoCardTitle}>構造図解</div>
                                        </div>
                                    </div>
                                    <MermaidDiagram code={initialResult.visuals.mermaidCode} />
                                </NeoCard>
                            )}
                            {initialResult.visuals.imageUrl && (
                                <NeoCard>
                                    <div className={styles.neoCardHeader}>
                                        <div className={styles.neoCardIcon}>
                                            <ImageIcon size={20} color="#ec4899" />
                                        </div>
                                        <div className={styles.neoCardTitleGroup}>
                                            <div className={styles.neoCardTitle}>コンセプトイメージ</div>
                                        </div>
                                    </div>
                                    <div className={styles.visualImageContainer}>
                                        <img src={initialResult.visuals.imageUrl} alt="Meeting Concept" className={styles.visualImage} />
                                    </div>
                                    <p className={styles.visualPrompt}>{initialResult.visuals.imagePrompt}</p>
                                </NeoCard>
                            )}
                        </div>
                    )}

                    {!isStreaming && initialResult && initialResult.multiModelResults && (
                        <ConsensusViewer results={initialResult.multiModelResults.results || []} />
                    )}
                </div>
            )}

        </div>
    )
}
