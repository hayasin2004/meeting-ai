'use client'

import { signout } from '@/app/auth/actions'
import { useState } from 'react'
import Link from 'next/link'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import { NeoDialog, NeoDialogContent } from '@/components/neo/NeoDialog'
// import { ThemeToggle } from '@/components/theme-toggle' - Removing/Hiding theme toggle as Neo design is strict
import { ProfileEditDialog } from '@/components/profile-edit-dialog'
import { DMChatView } from '@/components/dm-chat-view'
import { UserPickerDialog } from '@/components/user-picker-dialog'
import { MeetingListRow } from '@/components/meeting-list-row'
import styles from './dashboard.module.css'

interface DashboardViewProps {
    meetings: any[]
    currentProfile: any
    users: any[] // All users for picker
    recentConversations: any[]
}

export function DashboardView({ meetings, currentProfile, users, recentConversations }: DashboardViewProps) {
    const [selectedChatUser, setSelectedChatUser] = useState<any | null>(null)
    const [chatOpen, setChatOpen] = useState(false)
    const [activeTab, setActiveTab] = useState('overview')

    const openChat = (user: any) => {
        setSelectedChatUser(user)
        setChatOpen(true)
    }

    // Filter out current user from "New Message" list
    const otherUsers = users.filter(u => u.userId !== currentProfile.userId)

    // Calculate Stats
    const totalMeetings = meetings.length
    const hoursSaved = Math.floor(totalMeetings * 1.5) // Mock logic: 1.5 hours per meeting
    // Active Agents: Count distinct participants across all meetings (mock logic)
    // For now, let's just pick a number or calculate if we had participant data handy in a specific way.
    // We'll use a static number or count unique participants if available in the meeting object (which usually isn't fully populated here).
    // Let's assume 'Active Agents' roughly correlates to number of users - 1 (self) + some AI agents.
    const activeAgents = 12 // Hardcoded for design match, or calculate dynamic

    return (
        <div className={styles.container}>
            {/* Header Section */}
            <div className={styles.header}>
                <div className={styles.titleSection}>
                    <div className={styles.breadcrumb}>Workspace / <span style={{ textDecoration: 'underline', fontWeight: 'bold' }}>Dashboard</span></div>
                </div>
                <div className={styles.actions}>
                    <div className={styles.adminUser}>
                        <span>{currentProfile.name}</span>
                        <div className={styles.avatarCircle} style={{ backgroundColor: '#121212', color: '#fff', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {currentProfile.name?.[0] || 'U'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Tabs (Navigation - Visual only for now if we want to mimic sidebar, but let's keep text tabs) */}
            <div className={styles.tabsContainer}>
                <div className={styles.tabsList}>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'overview' ? styles.tabButtonActive : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        Dashboard
                    </button>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'profile' ? styles.tabButtonActive : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        Profile
                    </button>
                </div>

                {/* Overview Tab (Meetings) */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className={styles.statsGrid}>
                            <NeoCard style={{ padding: '1.5rem' }}>
                                <div className={styles.statLabel}>TOTAL MEETINGS</div>
                                <div className={styles.statNumber}>{totalMeetings}</div>
                            </NeoCard>
                            <NeoCard style={{ padding: '1.5rem', backgroundColor: 'var(--accent-purple)', color: 'white', border: '2px solid black' }}>
                                <div className={styles.statLabel} style={{ color: 'rgba(255,255,255,0.9)' }}>HOURS SAVED</div>
                                <div className={styles.statNumber} style={{ color: 'white' }}>{hoursSaved}</div>
                            </NeoCard>
                            <NeoCard style={{ padding: '1.5rem' }}>
                                <div className={styles.statLabel}>ACTIVE AGENTS</div>
                                <div className={styles.statNumber}>{activeAgents}</div>
                            </NeoCard>
                        </div>

                        {/* Recent Activity (Meeting List) */}
                        <div>
                            <h2 className={styles.sectionTitle}>Recent Activity</h2>
                            {meetings.length === 0 ? (
                                <div className={styles.emptyState}>
                                    <p>No lectures or meetings found.</p>
                                    <Link href="/meetings/new">
                                        <NeoButton>Create New</NeoButton>
                                    </Link>
                                </div>
                            ) : (
                                <div className={styles.meetingList}>
                                    {meetings.map((meeting: any) => (
                                        <MeetingListRow key={meeting.id} meeting={meeting} />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Plan Pro Mockup (Bottom Left in design, but we'll place it as a banner or card if suitable, or just omit if not critical. Design shows it in sidebar, we'll skip for now or add to sidebar later) */}
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <NeoCard>
                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Profile</h2>
                        </div>

                        <div className={styles.profileContainer}>
                            <div className={styles.profileAvatar}>
                                {currentProfile.avatarUrl ? (
                                    <img src={currentProfile.avatarUrl} alt={currentProfile.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <span>{currentProfile.name?.[0] || 'U'}</span>
                                )}
                            </div>
                            <div className={styles.profileInfo}>
                                <h3>{currentProfile.name}</h3>
                                <div className={styles.profileMeta}>
                                    <span className={styles.roleBadge}>{currentProfile.role}</span>
                                </div>
                                <p className={styles.email}>{currentProfile.email}</p>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem' }}>
                            <ProfileEditDialog profile={currentProfile} />
                            <form action={signout} style={{ marginTop: '1rem' }}>
                                <NeoButton variant="ghost" type="submit" size="sm">Logout</NeoButton>
                            </form>
                        </div>
                    </NeoCard>
                )}
            </div>

            <Link href="/meetings/new" style={{ position: 'fixed', bottom: '2rem', right: '2rem' }}>
                <NeoButton size="lg" style={{ borderRadius: '9999px', boxShadow: '4px 4px 0px black' }}>+ New Meeting</NeoButton>
            </Link>

            {/* Chat Dialog */}
            <NeoDialog open={chatOpen} onOpenChange={setChatOpen}>
                <NeoDialogContent title="Direct Messages" style={{ maxWidth: '600px', padding: 0 }}>
                    {selectedChatUser && (
                        <div style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
                            <DMChatView
                                myProfileId={currentProfile.id}
                                otherProfile={selectedChatUser}
                            />
                        </div>
                    )}
                </NeoDialogContent>
            </NeoDialog>
        </div>
    )
}
