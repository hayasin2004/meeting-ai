'use client';

import { useState } from 'react';
import NeoButton from '@/components/neo/NeoButton';
import NeoCard from '@/components/neo/NeoCard';
import { InviteMemberDialog } from '@/components/invite-member-dialog';
import { CreateMeetingDialog } from '@/components/create-meeting-dialog';
import { GroupMeetingList } from '@/components/group-meeting-list';
import { GroupChat } from '@/components/group-chat';
// import { DevTools } from '@/components/debug-user-tools'; // Optional, skipping for now layout-wise
import { Mail, Settings, Users } from 'lucide-react';
import styles from '@/app/groups/groups.module.css';

interface GroupDetailViewProps {
    group: any;
    meetings: any[];
    user: any;
}

export function GroupDetailView({ group, meetings, user }: GroupDetailViewProps) {
    const [activeTab, setActiveTab] = useState('members');

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.detailHeader}>
                <div className={styles.titleSection}>
                    <h1>{group.name}</h1>
                    <p>
                        {group.description || '説明なし'}
                    </p>
                </div>
                <div className={styles.actions}>
                    <NeoButton variant="outline" size="sm">
                        <Settings size={16} style={{ marginRight: '0.5rem' }} />
                        設定
                    </NeoButton>
                    <InviteMemberDialog groupId={group.id} />
                </div>
            </div>

            {/* Custom Tabs */}
            <div className={styles.tabsContainer}>
                <div className={styles.tabsList}>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'members' ? styles.tabButtonActive : ''}`}
                        onClick={() => setActiveTab('members')}
                    >
                        メンバー
                    </button>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'chat' ? styles.tabButtonActive : ''}`}
                        onClick={() => setActiveTab('chat')}
                    >
                        チャット
                    </button>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'meetings' ? styles.tabButtonActive : ''}`}
                        onClick={() => setActiveTab('meetings')}
                    >
                        ミーティング
                    </button>
                </div>

                {/* Members Tab */}
                {activeTab === 'members' && (
                    <div className={styles.membersGrid}>
                        <NeoCard>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
                                <Users style={{ marginRight: '0.5rem' }} />
                                アクティブメンバー ({group.members.length})
                            </h3>
                            <div>
                                {group.members.map((member: any) => (
                                    <div key={member.id} className={styles.memberItem}>
                                        <div className={styles.memberInfo}>
                                            <div className={styles.avatar}>
                                                {member.profile?.name?.[0] || '?'}
                                            </div>
                                            <div>
                                                <p style={{ fontWeight: 600 }}>{member.profile?.name || '不明なユーザー'}</p>
                                                <p style={{ fontSize: '0.875rem', color: '#666' }}>{member.profile?.email || 'メールアドレスなし'}</p>
                                            </div>
                                        </div>
                                        <div className={styles.roleBadge}>
                                            {member.role === 'ADMIN' ? '管理者' :
                                                member.role === 'MEMBER' ? 'メンバー' :
                                                    member.role}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </NeoCard>

                        {group.invitations.length > 0 && (
                            <NeoCard style={{ borderColor: 'var(--accent-purple)' }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', display: 'flex', alignItems: 'center', color: '#666' }}>
                                    <Mail style={{ marginRight: '0.5rem' }} />
                                    保留中の招待 ({group.invitations.length})
                                </h3>
                                <div>
                                    {group.invitations.map((invitation: any) => (
                                        <div key={invitation.id} className={styles.invitationItem}>
                                            <span>{invitation.email}</span>
                                            <span>
                                                {invitation.status === 'PENDING' ? '保留中' :
                                                    invitation.status === 'ACCEPTED' ? '承認済み' :
                                                        invitation.status === 'REJECTED' ? '拒否済み' :
                                                            invitation.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </NeoCard>
                        )}
                    </div>
                )}

                {/* Chat Tab */}
                {activeTab === 'chat' && (
                    <NeoCard>
                        <GroupChat groupId={group.id} currentUserId={user.id} />
                    </NeoCard>
                )}

                {/* Meetings Tab */}
                {activeTab === 'meetings' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <CreateMeetingDialog groupId={group.id} />
                        </div>
                        <GroupMeetingList meetings={meetings} />
                    </div>
                )}
            </div>
            {/* DevTools skipped for pure design pass, but can be added back if needed */}
        </div>
    );
}
