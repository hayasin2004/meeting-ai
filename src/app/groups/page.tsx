import { getUserGroups, getUserInvitations } from '@/actions/groups';
import { CreateGroupDialog } from '@/components/create-group-dialog';
import { PendingInvitations } from '@/components/pending-invitations'; // Review this later
import NeoCard from '@/components/neo/NeoCard';
import { Users } from 'lucide-react';
import Link from 'next/link';
import { BackgroundDecorations } from '@/components/neo/BackgroundDecorations';
import { MarkerHighlight } from '@/components/neo/MarkerHighlight';
import { NeoTape } from '@/components/neo/NeoTape';
import styles from './groups.module.css';

export default async function GroupsPage() {
    const [groups, invitations] = await Promise.all([
        getUserGroups(),
        getUserInvitations(),
    ]);

    return (
        <div className={styles.container}>
            {/* Background Decorations */}
            <BackgroundDecorations />

            <div className={styles.header}>
                <div className={styles.titleSection}>
                    <h1>
                        <MarkerHighlight color="var(--accent-lime)">
                            グループ
                        </MarkerHighlight>
                    </h1>
                    <p style={{ marginTop: '0.5rem' }}>
                        チームと共同作業スペースを管理します。
                    </p>
                </div>

                <CreateGroupDialog />
            </div>

            <div className={styles.pendingSection}>
                <PendingInvitations invitations={invitations} />
            </div>

            <div className={styles.groupGrid}>
                {groups.map((group, index) => (
                    <Link href={`/groups/${group.id}`} key={group.id} style={{ display: 'block', textDecoration: 'none', color: 'inherit', position: 'relative', zIndex: 1 }}>
                        <NeoCard style={{ height: '100%', position: 'relative' }}>
                            {/* Alternating tape colors */}
                            <NeoTape
                                position={index % 2 === 0 ? 'top-right' : 'top-left'}
                                color={index % 2 === 0 ? 'var(--accent-magenta)' : 'var(--accent-cyan)'}
                            />
                            <div style={{ marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{group.name}</h3>
                                <p style={{ fontSize: '0.875rem', color: '#666', minHeight: '3em', lineHeight: '1.5' }}>
                                    {group.description || '説明文がありません。'}
                                </p>
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#888', display: 'flex', alignItems: 'center' }}>
                                <Users size={16} style={{ marginRight: '0.5rem' }} />
                                {group._count.members} メンバー
                            </div>
                        </NeoCard>
                    </Link>
                ))}

                {groups.length === 0 && (
                    <div className={styles.emptyState} style={{ gridColumn: '1 / -1', position: 'relative' }}>
                        <NeoTape position="top-right" color="var(--accent-yellow)" />
                        <Users size={48} style={{ margin: '0 auto', opacity: 0.5, marginBottom: '1rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>グループがありません</h3>
                        <p>
                            最初のグループを作成して共同作業を始めましょう。
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
