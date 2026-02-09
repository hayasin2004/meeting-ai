'use client';

import { acceptInvitation } from '@/actions/groups';
import NeoButton from '@/components/neo/NeoButton';
import NeoCard from '@/components/neo/NeoCard';
import { Mail } from 'lucide-react';
import { useTransition } from 'react';
import styles from '@/app/groups/groups.module.css';

// Define filtered type based on what we return from getUserInvitations
type Invitation = {
    id: string;
    token: string;
    group: {
        name: string;
    };
    inviter: {
        name: string | null;
        email: string;
    };
    createdAt: Date;
};

export function PendingInvitations({ invitations }: { invitations: any[] }) {
    const [isPending, startTransition] = useTransition();

    if (invitations.length === 0) return null;

    const handleAccept = (token: string) => {
        startTransition(async () => {
            await acceptInvitation(token);
        });
    };

    return (
        <NeoCard style={{ marginBottom: '2rem', backgroundColor: '#eef2ff', borderColor: 'var(--accent-purple)' }}>
            <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    <Mail style={{ marginRight: '0.5rem', color: 'var(--accent-purple)' }} />
                    保留中の招待
                </h3>
                <p style={{ color: '#666' }}>
                    以下のグループへの招待が届いています。
                </p>
            </div>

            <div className={styles.invitationList} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {invitations.map((invite) => (
                    <div key={invite.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'var(--bg-surface)', border: '1px solid var(--ink)' }}>
                        <div style={{ flex: 1 }}>
                            <h4 style={{ fontWeight: 'bold' }}>{invite.group.name}</h4>
                            <p style={{ fontSize: '0.875rem', color: '#666' }}>
                                招待者: {invite.inviter.name || invite.inviter.email}
                            </p>
                        </div>
                        <NeoButton
                            onClick={() => handleAccept(invite.token)}
                            disabled={isPending}
                            size="sm"
                        >
                            {isPending ? '参加中...' : '招待を承諾'}
                        </NeoButton>
                    </div>
                ))}
            </div>
        </NeoCard>
    );
}
