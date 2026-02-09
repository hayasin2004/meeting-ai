'use client';

import { createGroup } from '@/actions/groups';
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
import { Textarea } from '@/components/ui/textarea';
import { Plus } from 'lucide-react';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

export function CreateGroupDialog() {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    async function onSubmit(formData: FormData) {
        startTransition(async () => {
            const result = await createGroup(formData);
            if (result.success) {
                setOpen(false);
                // Router refresh is handled by server action revalidatePath, but explicit refresh can be good
                // router.refresh(); 
            } else {
                alert('グループの作成に失敗しました: ' + result.error);
            }
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    グループを作成
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form action={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>新しいグループを作成</DialogTitle>
                        <DialogDescription>
                            チームメンバーと共同作業するためのグループを作成します。
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">グループ名</Label>
                            <Input id="name" name="name" placeholder="例: デザインチーム" required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">説明</Label>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="グループの簡単な説明..."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isPending}>
                            {isPending ? '作成中...' : 'グループを作成'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
