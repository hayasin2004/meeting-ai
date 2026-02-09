'use client';
import { createMeeting } from '@/app/meetings/actions';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus } from 'lucide-react';
import { useState, useTransition } from 'react';

interface CreateMeetingDialogProps {
    groupId?: string;
}

export function CreateMeetingDialog({ groupId }: CreateMeetingDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    async function onSubmit(formData: FormData) {
        if (groupId) {
            formData.append('groupId', groupId);
        }
        startTransition(async () => {
            // The action redirects, so we don't need to manually close or refresh usually, 
            // but if it stays on page (e.g. error), we might need handling.
            // For now, assuming success redirects. 
            // However, createMeeting in actions.ts redirects, so this might unmount before finishing if we are not careful?
            // Actually server actions that redirect will handle client side navigation.
            await createMeeting(formData);
            setOpen(false);
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    ミーティングを作成
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <form action={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>新規ミーティング作成</DialogTitle>
                        <DialogDescription>
                            AI駆動ミーティングの基本設定を行います。
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">ミーティングタイトル</Label>
                            <Input id="title" name="title" placeholder="例: 第4四半期マーケティング戦略" required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">説明</Label>
                            <Textarea id="description" name="description" placeholder="このミーティングの目的を簡単に記述してください..." />
                        </div>
                        <div className="grid gap-2">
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
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isPending}>
                            {isPending ? '作成中...' : '作成'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
