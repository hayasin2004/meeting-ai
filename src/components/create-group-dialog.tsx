'use client';

import { createGroup } from '@/actions/groups';
import NeoButton from '@/components/neo/NeoButton';
import { NeoDialog, NeoDialogContent, NeoDialogTrigger } from '@/components/neo/NeoDialog';
import { Plus } from 'lucide-react';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import styles from './dialogs.module.css';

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
        <NeoDialog open={open} onOpenChange={setOpen}>
            <NeoDialogTrigger asChild>
                <NeoButton>
                    <Plus size={16} style={{ marginRight: '0.5rem' }} />
                    グループを作成
                </NeoButton>
            </NeoDialogTrigger>
            <NeoDialogContent title="新しいグループを作成" className="sm:max-w-[500px]">
                <form action={onSubmit} className={styles.form}>
                    <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#666' }}>
                        チームメンバーと共同作業するためのグループを作成します。
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="name" className={styles.label} style={{ textAlign: 'left' }}>グループ名</label>
                        <input
                            id="name"
                            name="name"
                            placeholder="例: デザインチーム"
                            required
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="description" className={styles.label} style={{ textAlign: 'left' }}>説明</label>
                        <textarea
                            id="description"
                            name="description"
                            placeholder="グループの簡単な説明..."
                            className={styles.textarea}
                        />
                    </div>
                    <div className={styles.footer}>
                        <NeoButton type="submit" disabled={isPending}>
                            {isPending ? '作成中...' : 'グループを作成'}
                        </NeoButton>
                    </div>
                </form>
            </NeoDialogContent>
        </NeoDialog>
    );
}
