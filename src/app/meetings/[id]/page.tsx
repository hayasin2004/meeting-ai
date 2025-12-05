import { addAgendaItem, addParticipant, deleteAgendaItem, deleteMeeting, deleteParticipant, getMeeting, startDiscussion } from '@/app/meetings/actions'
import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import ReactMarkdown from 'react-markdown'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { notFound } from 'next/navigation'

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

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold">{meeting.title}</h1>
                    <p className="text-gray-500 mt-2">{meeting.description}</p>
                    <div className="mt-4 inline-block px-2 py-1 text-sm rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 capitalize">
                        {meeting.format}
                    </div>
                </div>
                <form action={deleteMeetingWithId}>
                    <Button variant="destructive">ミーティングを削除</Button>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>議題アイテム</CardTitle>
                        <CardDescription>議論するトピック</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {meeting.agendaItems.length === 0 ? (
                            <p className="text-sm text-gray-500">議題アイテムはまだありません。</p>
                        ) : (
                            <ul className="space-y-2">
                                {meeting.agendaItems.map((item: { id: string; content: string }) => (
                                    <li key={item.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                        <span>{item.content}</span>
                                        <form action={deleteAgendaItem.bind(null, item.id, meeting.id)}>
                                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">削除</Button>
                                        </form>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <form action={addAgendaItemWithId} className="flex gap-2">
                            <Input name="content" placeholder="新しい議題を追加..." required />
                            <Button type="submit" size="sm">追加</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>AI参加者</CardTitle>
                        <CardDescription>バーチャル参加者</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {meeting.participants.length === 0 ? (
                            <p className="text-sm text-gray-500">参加者が設定されていません。</p>
                        ) : (
                            <ul className="space-y-2">
                                {meeting.participants.map((participant: { id: string; name: string; role: string }) => (
                                    <li key={participant.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                        <div>
                                            <div className="font-medium">{participant.name}</div>
                                            <div className="text-xs text-gray-500">{participant.role}</div>
                                        </div>
                                        <form action={deleteParticipant.bind(null, participant.id, meeting.id)}>
                                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">削除</Button>
                                        </form>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <form action={addParticipantWithId} className="space-y-2 border-t pt-4">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label htmlFor="name" className="text-xs">名前</Label>
                                    <Input id="name" name="name" placeholder="名前" required className="h-8" />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="role" className="text-xs">役割</Label>
                                    <Input id="role" name="role" placeholder="役割" required className="h-8" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="personality" className="text-xs">性格 (任意)</Label>
                                <Input id="personality" name="personality" placeholder="例: 批判的、楽観的" className="h-8" />
                            </div>
                            <Button type="submit" size="sm" className="w-full">参加者を追加</Button>
                        </form>
                    </CardContent>
                </Card>

            </div>

            <Card>
                <CardHeader>
                    <CardTitle>ディスカッション</CardTitle>
                    <CardDescription>議題と参加者に基づくAI生成の議論</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {meeting.results.length > 0 ? (
                        <div className="space-y-6">
                            {meeting.results.map((result: { id: string; content: string; createdAt: Date }) => (
                                <div key={result.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2 relative group">
                                    <div className="flex justify-between items-start">
                                        <div className="text-xs text-gray-500">{new Date(result.createdAt).toLocaleString()}</div>
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            <CopyButton text={result.content} />
                                        </div>
                                    </div>
                                    <div className="prose dark:prose-invert max-w-none text-sm">
                                        <ReactMarkdown>{result.content}</ReactMarkdown>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">ディスカッションはまだ生成されていません。</p>
                    )}

                    <form action={startDiscussionWithId}>
                        <Button
                            type="submit"
                            disabled={meeting.agendaItems.length === 0 || meeting.participants.length === 0}
                        >
                            ディスカッションを開始
                        </Button>
                        {(meeting.agendaItems.length === 0 || meeting.participants.length === 0) && (
                            <p className="text-xs text-red-500 mt-2">
                                ディスカッションを開始するには、少なくとも1つの議題アイテムと1人の参加者を追加してください。
                            </p>
                        )}
                    </form>
                </CardContent>
            </Card>
        </div>

    )
}

