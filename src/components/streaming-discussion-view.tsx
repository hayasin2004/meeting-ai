'use client'

import React, { useState, useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Loader2, LayoutTemplate, Presentation } from 'lucide-react'
import { DiscussionViewer, VerificationResult } from '@/components/discussion-viewer'
import { saveDiscussionResult } from '@/app/meetings/actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { SlideViewer } from '@/components/slide-viewer'
import { ConsensusViewer } from '@/components/consensus-viewer'
import { MermaidDiagram } from '@/components/mermaid-diagram'
import { CopyButton } from '@/components/copy-button'
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog"
import { Image, ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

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

        if (isOwner) return;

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
        if (!isOwner) return;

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
        5. Each object must have:
           - "speaker": Name of the participant.
           - "content": Their speech text.
        
        Example:
        [
          { "speaker": "Alice", "content": "Hello everyone." },
          { "speaker": "Bob", "content": "Hi Alice." }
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
            const msg = `エラーが発生しました: ${e.message || 'Unknown error'}`;
            setError(msg);
            toast.error(msg);
            setIsStreaming(false)
            setIsLoading(false)
        }
    }

    const displayContent = isStreaming ? completion : (initialResult?.content || '')
    const hasContent = displayContent.length > 0

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">ディスカッション</h2>
                </div>
                {/* DEBUG SECTION */}

                {hasContent && (
                    <CopyButton text={displayContent} />
                )}
            </div>

            {!hasContent && !isLoading ? (
                /* Empty State */
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-full">
                            <Sparkles className="w-8 h-8 text-gray-400" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold text-lg">ディスカッションを開始</h3>
                            <p className="text-sm text-gray-500 max-w-sm">
                                議題と参加者を設定して、AIによる議論シミュレーションを開始しましょう。
                            </p>
                        </div>
                        {isOwner ? (
                            <Button
                                size="lg"
                                className="mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md"
                                onClick={handleStart}
                            >
                                <Sparkles className="w-4 h-4 mr-2" />
                                議論を開始する
                            </Button>
                        ) : (
                            <div className="text-sm text-muted-foreground mt-4 p-2 bg-muted rounded">
                                主催者が開始するのを待っています...
                            </div>
                        )}

                    </CardContent>
                </Card>
            ) : (
                /* Content State (Streaming or Static) */
                <div className="space-y-6">
                    <DiscussionViewer
                        content={displayContent}
                        verification={!isStreaming && initialResult ? initialResult.verification : null}
                    />

                    {/* Action Buttons (Only show when NOT streaming and we have result) */}
                    {!isStreaming && initialResult && isOwner && (
                        <div className="flex justify-center pt-4 gap-4 flex-wrap">
                            <Button variant="outline" size="lg" className="gap-2" onClick={handleStart}>
                                <Sparkles className="w-4 h-4" />
                                再生成する
                            </Button>
                            {generateVisualsAction && (
                                <form action={generateVisualsAction}>
                                    <Button variant="default" size="lg" className="gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white">
                                        <LayoutTemplate className="w-4 h-4" />
                                        資料・図解を生成
                                    </Button>
                                </form>
                            )}
                            {generatePresentationAction && (
                                <form action={generatePresentationAction}>
                                    <Button variant="outline" size="lg" className="gap-2 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-800 dark:hover:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">
                                        <Presentation className="w-4 h-4" />
                                        スライド生成
                                    </Button>
                                </form>
                            )}
                            {generateConsensusAction && (
                                <form action={generateConsensusAction}>
                                    <Button variant="outline" size="lg" className="gap-2 border-purple-200 hover:bg-purple-50 dark:border-purple-800 dark:hover:bg-purple-900/20 text-purple-700 dark:text-purple-300">
                                        <Sparkles className="w-4 h-4" />
                                        他モデルと合意形成
                                    </Button>
                                </form>
                            )}
                        </div>
                    )}

                    {!isStreaming && initialResult && !isOwner && (
                        <div className="text-center text-sm text-muted-foreground">
                            管理者のみが操作を行えます
                        </div>
                    )}

                    {/* Show visual/presentation/consensus results only if static and present */}
                    {!isStreaming && initialResult && initialResult.presentation && (
                        <div className="mt-8 mb-4">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 p-8 rounded-xl cursor-pointer hover:shadow-xl transition-all group relative overflow-hidden">
                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                                        <div className="relative z-10 flex flex-col items-center justify-center text-white space-y-3">
                                            <Presentation className="w-12 h-12 text-white/80 group-hover:scale-110 transition-transform duration-300" />
                                            <div className="text-xl font-bold">プレゼンテーションを表示</div>
                                            <p className="text-white/60 text-sm">クリックしてフルスクリーンで表示</p>
                                        </div>
                                    </div>
                                </DialogTrigger>
                                <DialogContent className="max-w-5xl w-full bg-transparent border-none p-0 shadow-none">
                                    <DialogTitle className="sr-only">プレゼンテーションスライド</DialogTitle>
                                    <div className="w-full">
                                        <SlideViewer slides={initialResult.presentation.slides} />
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}

                    {!isStreaming && initialResult && initialResult.visuals && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                            {initialResult.visuals.mermaidCode && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <LayoutTemplate className="w-5 h-5 text-indigo-500" />
                                            構造図解
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <MermaidDiagram code={initialResult.visuals.mermaidCode} />
                                    </CardContent>
                                </Card>
                            )}
                            {initialResult.visuals.imageUrl && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <ImageIcon className="w-5 h-5 text-pink-500" />
                                            コンセプトイメージ
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="relative aspect-square rounded-lg overflow-hidden border border-gray-100">
                                            <img src={initialResult.visuals.imageUrl} alt="Meeting Concept" className="object-cover w-full h-full" />
                                        </div>
                                        <p className="text-xs text-gray-400 mt-2 italic">{initialResult.visuals.imagePrompt}</p>
                                    </CardContent>
                                </Card>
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
