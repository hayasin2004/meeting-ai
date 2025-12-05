import { addAgendaItem, addParticipant, deleteAgendaItem, deleteMeeting, deleteParticipant, getMeeting, startDiscussion, generateVisuals, generatePresentation, generateConsensus } from '@/app/meetings/actions'
import { CopyButton } from '@/components/copy-button'
import { DiscussionViewer, VerificationResult } from '@/components/discussion-viewer'
import { MermaidDiagram } from '@/components/mermaid-diagram'
import { MermaidDiagram } from '@/components/mermaid-diagram'
import { SlideViewer } from '@/components/slide-viewer'
import { ConsensusViewer } from '@/components/consensus-viewer'
import { Image, ImageIcon, LayoutTemplate, Presentation } from 'lucide-react'
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ThemeToggle } from '@/components/theme-toggle'
import { notFound } from 'next/navigation'
import { Calendar, Clock, MapPin, Users, List, Trash2, Plus, Sparkles } from 'lucide-react'

export default async function MeetingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const meeting = await getMeeting(id)

    if (!meeting) {
        notFound()
    }

    const deleteMeetingWithId = deleteMeeting.bind(null, meeting.id)
    const addAgendaItemWithId = addAgendaItem.bind(null, meeting.id)

    const addParticipantWithId = addParticipant.bind(null, meeting.id)
    const startDiscussionWithId = startDiscussion.bind(null, meeting.id)

    const latestResult = meeting.results.length > 0 ? meeting.results[meeting.results.length - 1] : null
    const generateVisualsWithId = latestResult ? generateVisuals.bind(null, meeting.id, latestResult.id) : async () => { }
    const generatePresentationWithId = latestResult ? generatePresentation.bind(null, meeting.id, latestResult.id) : async () => { }
    const generateConsensusWithId = latestResult ? generateConsensus.bind(null, meeting.id, latestResult.id) : async () => { }

    const visuals = latestResult?.visuals as { mermaidCode?: string, imageUrl?: string, imagePrompt?: string } | null
    const presentation = latestResult?.presentation as { slides: [] } | null

    // Meeting createdAt is available from schema
    const meetingDate = meeting.createdAt ? new Date(meeting.createdAt).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '日付不明'

    return (
        <div className="container mx-auto py-10 space-y-8 max-w-5xl">
            {/* Meeting Header */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                <div className="flex justify-between items-start mb-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 capitalize">
                                {meeting.format}
                            </span>
                            <span className="flex items-center text-sm text-gray-500 dark:text-gray-400 gap-1">
                                <Calendar className="w-4 h-4" />
                                {meetingDate}
                            </span>
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">{meeting.title}</h1>
                        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl">{meeting.description || '説明なし'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <form action={deleteMeetingWithId}>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                                <Trash2 className="w-5 h-5" />
                            </Button>
                        </form>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-start gap-3 text-sm">
                        <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                            <span className="font-semibold block text-gray-700 dark:text-gray-300">場所</span>
                            <span className="text-gray-600 dark:text-gray-400">オンライン / 仮想会議室</span>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-sm">
                        <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                            <span className="font-semibold block text-gray-700 dark:text-gray-300">主催者 (ファシリテーター)</span>
                            <span className="text-gray-600 dark:text-gray-400">あなた (AIアシスタント)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Agenda & Participants Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="h-full flex flex-col">
                    <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                                <List className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">議題アイテム</CardTitle>
                                <CardDescription>議論するトピック</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col gap-4">
                        <div className="flex-1 space-y-2">
                            {meeting.agendaItems.length === 0 ? (
                                <p className="text-sm text-gray-500 italic py-4 text-center">議題アイテムはまだありません。</p>
                            ) : (
                                <ul className="space-y-2">
                                    {meeting.agendaItems.map((item: { id: string; content: string }) => (
                                        <li key={item.id} className="flex justify-between items-start p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
                                            <span className="text-sm font-medium pt-1">{item.content}</span>
                                            <form action={deleteAgendaItem.bind(null, item.id, meeting.id)}>
                                                <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-red-500">
                                                    <Trash2 className="w-3 h-3" />
                                                </Button>
                                            </form>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <form action={addAgendaItemWithId} className="flex gap-2 pt-2">
                            <Input name="content" placeholder="新しい議題を追加..." required className="bg-white dark:bg-gray-900" />
                            <Button type="submit" size="sm" className="shrink-0">
                                <Plus className="w-4 h-4 mr-1" /> 追加
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="h-full flex flex-col">
                    <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                                <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">AI参加者</CardTitle>
                                <CardDescription>議論に参加するペルソナ</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col gap-4">
                        <div className="flex-1 space-y-2">
                            {meeting.participants.length === 0 ? (
                                <p className="text-sm text-gray-500 italic py-4 text-center">参加者が設定されていません。</p>
                            ) : (
                                <ul className="space-y-2">
                                    {meeting.participants.map((participant: { id: string; name: string; role: string }) => (
                                        <li key={participant.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                                    {participant.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-medium text-sm">{participant.name}</div>
                                                    <div className="text-xs text-gray-500">{participant.role}</div>
                                                </div>
                                            </div>
                                            <form action={deleteParticipant.bind(null, participant.id, meeting.id)}>
                                                <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-red-500">
                                                    <Trash2 className="w-3 h-3" />
                                                </Button>
                                            </form>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <form action={addParticipantWithId} className="space-y-3 pt-2">
                            <div className="grid grid-cols-[1fr,1fr,auto] gap-2">
                                <div className="space-y-1">
                                    <Input id="name" name="name" placeholder="名前" required className="h-9 bg-white dark:bg-gray-900" />
                                </div>
                                <div className="space-y-1">
                                    <Input id="role" name="role" placeholder="役割" required className="h-9 bg-white dark:bg-gray-900" />
                                </div>
                                <Button type="submit" size="sm" className="h-9 px-3">
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {/* Discussion Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">ディスカッション</h2>
                    </div>
                    {meeting.results.length > 0 && (
                        <CopyButton text={meeting.results[meeting.results.length - 1].content} />
                    )}
                </div>

                {meeting.results.length === 0 ? (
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
                            <form action={startDiscussionWithId}>
                                <Button size="lg" className="mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md">
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    議論を開始する
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        <DiscussionViewer
                            content={meeting.results[meeting.results.length - 1].content}
                            verification={meeting.results[meeting.results.length - 1].verification as unknown as VerificationResult}
                        />

                        <div className="flex justify-center pt-4 gap-4">
                            <form action={startDiscussionWithId}>
                                <Button variant="outline" size="lg" className="gap-2">
                                    <Sparkles className="w-4 h-4" />
                                    再生成する
                                </Button>
                            </form>
                            <form action={generateVisualsWithId}>
                                <Button variant="default" size="lg" className="gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white">
                                    <LayoutTemplate className="w-4 h-4" />
                                    資料・図解を生成
                                </Button>
                            </form>
                            <form action={generatePresentationWithId}>
                                <Button variant="outline" size="lg" className="gap-2 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-800 dark:hover:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">
                                    <Presentation className="w-4 h-4" />
                                    スライド生成
                                </Button>
                            </form>
                            <form action={generateConsensusWithId}>
                                <Button variant="outline" size="lg" className="gap-2 border-purple-200 hover:bg-purple-50 dark:border-purple-800 dark:hover:bg-purple-900/20 text-purple-700 dark:text-purple-300">
                                    <Sparkles className="w-4 h-4" />
                                    他モデルと合意形成
                                </Button>
                            </form>
                        </div>

                        {presentation && (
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
                                        <div className="w-full">
                                            <SlideViewer slides={presentation.slides} />
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        )}

                        {visuals && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                                {visuals.mermaidCode && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                <LayoutTemplate className="w-5 h-5 text-indigo-500" />
                                                構造図解
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <MermaidDiagram code={visuals.mermaidCode} />
                                        </CardContent>
                                    </Card>
                                )}
                                {visuals.imageUrl && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                <ImageIcon className="w-5 h-5 text-pink-500" />
                                                コンセプトイメージ
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="relative aspect-square rounded-lg overflow-hidden border border-gray-100">
                                                <img src={visuals.imageUrl} alt="Meeting Concept" className="object-cover w-full h-full" />
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2 italic">{visuals.imagePrompt}</p>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
