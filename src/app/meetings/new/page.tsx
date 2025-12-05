import { createMeeting } from '@/app/meetings/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import Link from 'next/link'

export default function NewMeetingPage() {
    return (
        <div className="container mx-auto py-10 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle>新規ミーティング作成</CardTitle>
                    <CardDescription>AI駆動ミーティングの基本設定を行います。</CardDescription>
                </CardHeader>
                <form action={createMeeting}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">ミーティングタイトル</Label>
                            <Input id="title" name="title" placeholder="例: 第4四半期マーケティング戦略" required />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">説明</Label>
                            <Textarea id="description" name="description" placeholder="このミーティングの目的を簡単に記述してください..." />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="format">ミーティング形式</Label>
                            <Select name="format" required defaultValue="brainstorming">
                                <SelectTrigger>
                                    <SelectValue placeholder="形式を選択" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="brainstorming">ブレインストーミング</SelectItem>
                                    <SelectItem value="debate">ディベート</SelectItem>
                                    <SelectItem value="interview">インタビュー</SelectItem>
                                    <SelectItem value="feedback">フィードバックセッション</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <Link href="/dashboard">
                            <Button variant="ghost">キャンセル</Button>
                        </Link>
                        <Button type="submit">作成</Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
