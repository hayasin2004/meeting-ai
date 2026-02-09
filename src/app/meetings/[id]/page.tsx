import { addAgendaItem, addParticipant, deleteAgendaItem, deleteMeeting, deleteParticipant, getMeeting, generateVisuals, generatePresentation, generateConsensus } from '@/app/meetings/actions'
import { getCurrentUserForPresence } from '@/app/meetings/user-actions'
import { PresenceIndicator } from '@/components/presence-indicator'
import { StreamingDiscussionView } from '@/components/streaming-discussion-view'
import { VerificationResult } from '@/components/discussion-viewer'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import { notFound } from 'next/navigation'
import { Calendar, MapPin, Users, List, Trash2, Plus, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import styles from '../meetings.module.css'

export default async function MeetingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const meeting = await getMeeting(id)

    if (!meeting) {
        notFound()
    }

    const deleteMeetingWithId = deleteMeeting.bind(null, meeting.id)
    const addAgendaItemWithId = addAgendaItem.bind(null, meeting.id)
    const addParticipantWithId = addParticipant.bind(null, meeting.id)

    const latestResult = meeting.results.length > 0 ? meeting.results[meeting.results.length - 1] : null
    const generateVisualsWithId = latestResult ? generateVisuals.bind(null, meeting.id, latestResult.id) : undefined
    const generatePresentationWithId = latestResult ? generatePresentation.bind(null, meeting.id, latestResult.id) : undefined
    const generateConsensusWithId = latestResult ? generateConsensus.bind(null, meeting.id, latestResult.id) : undefined

    const visuals = latestResult?.visuals as { mermaidCode?: string, imageUrl?: string, imagePrompt?: string } | null
    const presentation = latestResult?.presentation as { slides: [] } | null

    const currentUser = await getCurrentUserForPresence()
    const isOwner = currentUser && (meeting as any).userId === currentUser.id;

    const isLive = meeting.status === 'live' || meeting.status === 'in_progress'

    return (
        <div className={styles.container}>
            {/* Sidebar (Left) */}
            <div className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <div className={styles.meetingMeta}>
                        <Link href="/" style={{ fontSize: '0.75rem', color: '#666', display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                            <ArrowLeft size={12} style={{ marginRight: '4px' }} /> Dashboard
                        </Link>
                        {isLive && (
                            <div className={styles.statusLive}>
                                <div className={styles.statusLiveDot} />
                                LIVE ROOM
                            </div>
                        )}
                        <h1 className={styles.meetingTitle}>{meeting.title}</h1>
                        <div className={styles.meetingDate}>
                            <Calendar size={14} /> {new Date(meeting.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                </div>

                {/* Agents Section */}
                <div>
                    <div className={styles.sectionTitle}>
                        <span>Agents</span>
                        <span className={styles.count}>{meeting.participants.length}</span>
                    </div>
                    {meeting.participants.length === 0 ? (
                        <p style={{ color: '#888', fontStyle: 'italic', fontSize: '0.875rem' }}>No agents added.</p>
                    ) : (
                        <ul className={styles.list}>
                            {meeting.participants.map((participant: { id: string; name: string; role: string }) => (
                                <li key={participant.id} className={styles.listItem}>
                                    <div className={styles.participantItem}>
                                        <div className={styles.avatar} style={{ backgroundColor: getColorForPersona(participant.name) }}>
                                            {participant.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{participant.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#666' }}>{participant.role}</div>
                                        </div>
                                    </div>
                                    {isOwner && (
                                        <form action={deleteParticipant.bind(null, participant.id, meeting.id)}>
                                            <button type="submit" style={{ opacity: 0.5, cursor: 'pointer', border: 'none', background: 'none' }}>
                                                <Trash2 size={14} />
                                            </button>
                                        </form>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                    {isOwner && (
                        <form action={addParticipantWithId} style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <input name="name" placeholder="Name" required className={styles.input} style={{ width: '40%', fontSize: '0.9rem', border: '2px solid black', padding: '0.5rem' }} />
                                <input name="role" placeholder="Role (e.g. Critical)" required className={styles.input} style={{ flex: 1, fontSize: '0.9rem', border: '2px solid black', padding: '0.5rem' }} />
                            </div>
                            <NeoButton type="submit" size="md" variant="primary" style={{ width: '100%', justifyContent: 'center' }}>
                                <Plus size={16} style={{ marginRight: '8px' }} /> Add Agent
                            </NeoButton>
                        </form>
                    )}
                </div>

                {/* Agenda Section */}
                <div>
                    <div className={styles.sectionTitle}>
                        <span>Topic / Agenda</span>
                    </div>
                    {/* Floating List Items instead of Card for Pop Look? Or NeoCard? Let's use NeoCard but transparent or white */}
                    <NeoCard style={{ padding: '1rem', border: '2px solid black', boxShadow: '4px 4px 0 black' }}>
                        <ul className={styles.list}>
                            {meeting.agendaItems.map((item: { id: string; content: string }) => (
                                <li key={item.id} style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px dashed #ccc' }}>
                                    {item.content}
                                    {isOwner && (
                                        <form action={deleteAgendaItem.bind(null, item.id, meeting.id)}>
                                            <button type="submit" style={{ opacity: 0.5, cursor: 'pointer', border: 'none', background: 'none' }}>
                                                <Trash2 size={16} />
                                            </button>
                                        </form>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {isOwner && (
                            <form action={addAgendaItemWithId} style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                                <input name="content" placeholder="Add topic..." required className={styles.input} style={{ flex: 1, fontSize: '0.9rem', border: '2px solid black', padding: '0.5rem' }} />
                                <NeoButton type="submit" size="sm" style={{ padding: '0 0.75rem' }}><Plus size={16} /></NeoButton>
                            </form>
                        )}
                    </NeoCard>
                </div>
            </div>

            {/* Main Content (Chat) */}
            <div className={styles.mainContent}>
                <div className={styles.chatHeader}>
                    <div className={styles.chatTitle}>
                        TOPIC: {meeting.agendaItems[0]?.content || 'General Discussion'}
                    </div>
                    <div className={styles.headerActions}>
                        {currentUser && (
                            <PresenceIndicator
                                meetingId={meeting.id}
                                currentUser={currentUser}
                            />
                        )}
                        {/* Only show delete if strictly needed, or maybe move to settings to cleaner UI */}
                        {isOwner && (
                            <form action={deleteMeetingWithId}>
                                <NeoButton variant="destructive" size="sm" style={{ padding: '0.5rem' }}>
                                    <Trash2 size={16} />
                                </NeoButton>
                            </form>
                        )}
                    </div>
                </div>

                <div className={styles.chatWindow}>
                    <StreamingDiscussionView
                        meetingId={meeting.id}
                        initialResult={latestResult ? {
                            content: latestResult.content,
                            verification: latestResult.verification as unknown as VerificationResult,
                            visuals: visuals,
                            presentation: presentation,
                            multiModelResults: latestResult.multiModelResults
                        } : null}
                        context={{
                            title: meeting.title,
                            format: meeting.format,
                            agendaItems: meeting.agendaItems,
                            participants: meeting.participants
                        }}
                        generateVisualsAction={generateVisualsWithId}
                        generatePresentationAction={generatePresentationWithId}
                        generateConsensusAction={generateConsensusWithId}
                        isOwner={!!isOwner}
                    />
                </div>
            </div>
        </div>
    )
}

function getColorForPersona(name: string) {
    const n = name.toLowerCase();
    if (n.includes('leo') || n.includes('lion')) return '#fde047'; // Yellow
    if (n.includes('owl') || n.includes('logic')) return '#0ea5e9'; // Blue
    if (n.includes('uni') || n.includes('creative')) return '#c084fc'; // Purple
    return '#f3f4f6'; // Gray
}
