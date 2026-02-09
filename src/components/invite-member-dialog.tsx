'use client';

import { inviteUser } from '@/actions/groups';
import NeoButton from '@/components/neo/NeoButton';
import { NeoDialog, NeoDialogContent, NeoDialogTrigger } from '@/components/neo/NeoDialog';
import { UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';
import styles from './dialogs.module.css';

export function InviteMemberDialog({ groupId }: { groupId: string }) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [inviteUrl, setInviteUrl] = useState<string | null>(null);

    async function onSubmit(formData: FormData) {
        startTransition(async () => {
            const result = await inviteUser(formData);
            if (result.success && result.inviteUrl) {
                setInviteUrl(result.inviteUrl);
                // alert('Invitation sent successfully!');
            } else {
                alert('ユーザーの招待に失敗しました: ' + result.error);
            }
        });
    }

    const handleCopy = () => {
        if (inviteUrl) {
            navigator.clipboard.writeText(inviteUrl);
            alert('クリップボードにコピーしました！');
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
        if (!newOpen) {
            setInviteUrl(null); // Reset on close
        }
    };

    return (
        <NeoDialog open={open} onOpenChange={handleOpenChange}>
            <NeoDialogTrigger asChild>
                <NeoButton variant="secondary" size="sm">
                    <UserPlus size={16} style={{ marginRight: '0.5rem' }} />
                    メンバーを招待
                </NeoButton>
            </NeoDialogTrigger>
            <NeoDialogContent title="メンバーを招待" className="sm:max-w-[500px]">
                {inviteUrl ? (
                    <div style={{ padding: '1rem 0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: '#f4f4f5', marginBottom: '1rem', wordBreak: 'break-all', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
                            <p style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{inviteUrl}</p>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '1rem' }}>
                            このリンクをユーザーに共有してグループに参加させてください。
                        </p>
                        <NeoButton onClick={handleCopy} variant="secondary" style={{ width: '100%' }}>
                            リンクをコピー
                        </NeoButton>
                    </div>
                ) : (
                    <form action={onSubmit} className={styles.form}>
                        <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#666' }}>
                            このグループに参加するための招待をメールで送信します。
                        </div>
                        <input type="hidden" name="groupId" value={groupId} />
                        <div className={styles.inputGroup}>
                            <label htmlFor="email" className={styles.label} style={{ textAlign: 'left' }}>メールアドレス</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="colleague@example.com"
                                required
                                className={styles.input}
                            />
                        </div>
                        <div className={styles.footer}>
                            <NeoButton type="submit" disabled={isPending}>
                                {isPending ? 'リンク生成中...' : '招待リンクを生成'}
                            </NeoButton>
                        </div>
                    </form>
                )}
            </NeoDialogContent>
        </NeoDialog>
    );
}
