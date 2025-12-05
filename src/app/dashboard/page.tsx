import { getMeetings } from '@/app/meetings/actions'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export default async function DashboardPage() {
    const meetings = await getMeetings()

    return (
        <div className="container mx-auto py-10">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">マイミーティング</h1>
                <div className="flex gap-4 items-center">
                    <ThemeToggle />
                    <Link href="/meetings/new">
                        <Button>新規ミーティング作成</Button>
                    </Link>
                </div>
            </div>

            {meetings.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <h2 className="text-xl font-semibold mb-2">ミーティングが見つかりません</h2>
                    <p className="text-gray-500 mb-4">最初のミーティングを作成して始めましょう。</p>
                    <Link href="/meetings/new">
                        <Button variant="outline">ミーティングを作成</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {meetings.map((meeting: { id: string; title: string; description: string | null; createdAt: Date; format: string }) => (
                        <Card key={meeting.id}>
                            <CardHeader>
                                <CardTitle>{meeting.title}</CardTitle>
                                <CardDescription>{new Date(meeting.createdAt).toLocaleDateString()}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-500 line-clamp-2">{meeting.description || '説明なし'}</p>
                                <div className="mt-2 inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    {meeting.format}
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Link href={`/meetings/${meeting.id}`} className="w-full">
                                    <Button variant="secondary" className="w-full">詳細を見る</Button>
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
