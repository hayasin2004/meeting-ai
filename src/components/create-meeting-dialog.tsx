'use client';
import { createMeeting } from '@/app/meetings/actions';
import NeoButton from '@/components/neo/NeoButton';
import { NeoDialog, NeoDialogContent, NeoDialogTrigger } from '@/components/neo/NeoDialog';
import { Plus } from 'lucide-react';
import { useState, useTransition } from 'react';
import styles from './dialogs.module.css';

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
            await createMeeting(formData);
            setOpen(false);
        });
    }

    return (
        <NeoDialog open={open} onOpenChange={setOpen}>
            <NeoDialogTrigger asChild>
                <NeoButton>
                    <Plus size={16} style={{ marginRight: '0.5rem' }} />
                    ミーティングを作成
                </NeoButton>
            </NeoDialogTrigger>
            <NeoDialogContent title="新規ミーティング作成" className="sm:max-w-[500px]">
                <form action={onSubmit} className={styles.form}>
                    <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#666' }}>
                        AI駆動ミーティングの基本設定を行います。
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="title" className={styles.label} style={{ textAlign: 'left' }}>ミーティングタイトル</label>
                        <input
                            id="title"
                            name="title"
                            placeholder="例: 第4四半期マーケティング戦略"
                            required
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="description" className={styles.label} style={{ textAlign: 'left' }}>説明</label>
                        <textarea
                            id="description"
                            name="description"
                            placeholder="このミーティングの目的を簡単に記述してください..."
                            className={styles.textarea}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="format" className={styles.label} style={{ textAlign: 'left' }}>ミーティング形式</label>
                        <select
                            name="format"
                            required
                            defaultValue="brainstorming"
                            className={styles.select}
                        >
                            <option value="brainstorming">ブレインストーミング</option>
                            <option value="debate">ディベート</option>
                            <option value="interview">インタビュー</option>
                            <option value="feedback">フィードバックセッション</option>
                        </select>
                    </div>
                    <div className={styles.footer}>
                        <NeoButton type="submit" disabled={isPending}>
                            {isPending ? '作成中...' : '作成'}
                        </NeoButton>
                    </div>
                </form>
            </NeoDialogContent>
        </NeoDialog>
    );
}
