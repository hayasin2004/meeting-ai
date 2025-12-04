import { addAgendaItem, addParticipant, deleteAgendaItem, deleteMeeting, deleteParticipant, getMeeting, startDiscussion } from '@/app/meetings/actions'
import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import ReactMarkdown from 'react-markdown'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { notFound } from 'next/navigation'

export default async function MeetingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const meeting = await getMeeting(id)

    if (!meeting) {
        notFound()
    }

    const deleteMeetingWithId = deleteMeeting.bind(null, meeting.id)
    const addAgendaItemWithId = addAgendaItem.bind(null, meeting.id)

    const addParticipantWithId = addParticipant.bind(null, meeting.id)
    const startDiscussionWithId = startDiscussion.bind(null, meeting.id)

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold">{meeting.title}</h1>
                    <p className="text-gray-500 mt-2">{meeting.description}</p>
                    <div className="mt-4 inline-block px-2 py-1 text-sm rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 capitalize">
                        {meeting.format}
                    </div>
                </div>
                <form action={deleteMeetingWithId}>
                    <Button variant="destructive">Delete Meeting</Button>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Agenda Items</CardTitle>
                        <CardDescription>Topics to be discussed</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {meeting.agendaItems.length === 0 ? (
                            <p className="text-sm text-gray-500">No agenda items yet.</p>
                        ) : (
                            <ul className="space-y-2">
                                {meeting.agendaItems.map((item: { id: string; content: string }) => (
                                    <li key={item.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                        <span>{item.content}</span>
                                        <form action={deleteAgendaItem.bind(null, item.id, meeting.id)}>
                                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">Delete</Button>
                                        </form>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <form action={addAgendaItemWithId} className="flex gap-2">
                            <Input name="content" placeholder="Add new agenda item..." required />
                            <Button type="submit" size="sm">Add</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>AI Participants</CardTitle>
                        <CardDescription>Virtual attendees</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {meeting.participants.length === 0 ? (
                            <p className="text-sm text-gray-500">No participants configured.</p>
                        ) : (
                            <ul className="space-y-2">
                                {meeting.participants.map((participant: { id: string; name: string; role: string }) => (
                                    <li key={participant.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                        <div>
                                            <div className="font-medium">{participant.name}</div>
                                            <div className="text-xs text-gray-500">{participant.role}</div>
                                        </div>
                                        <form action={deleteParticipant.bind(null, participant.id, meeting.id)}>
                                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">Delete</Button>
                                        </form>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <form action={addParticipantWithId} className="space-y-2 border-t pt-4">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label htmlFor="name" className="text-xs">Name</Label>
                                    <Input id="name" name="name" placeholder="Name" required className="h-8" />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="role" className="text-xs">Role</Label>
                                    <Input id="role" name="role" placeholder="Role" required className="h-8" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="personality" className="text-xs">Personality (Optional)</Label>
                                <Input id="personality" name="personality" placeholder="e.g. Critical, Optimistic" className="h-8" />
                            </div>
                            <Button type="submit" size="sm" className="w-full">Add Participant</Button>
                        </form>
                    </CardContent>
                </Card>

            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Discussion</CardTitle>
                    <CardDescription>AI-generated discussion based on agenda and participants</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {meeting.results.length > 0 ? (
                        <div className="space-y-6">
                            {meeting.results.map((result: { id: string; content: string; createdAt: Date }) => (
                                <div key={result.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2 relative group">
                                    <div className="flex justify-between items-start">
                                        <div className="text-xs text-gray-500">{new Date(result.createdAt).toLocaleString()}</div>
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            <CopyButton text={result.content} />
                                        </div>
                                    </div>
                                    <div className="prose dark:prose-invert max-w-none text-sm">
                                        <ReactMarkdown>{result.content}</ReactMarkdown>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">No discussion generated yet.</p>
                    )}

                    <form action={startDiscussionWithId}>
                        <Button
                            type="submit"
                            disabled={meeting.agendaItems.length === 0 || meeting.participants.length === 0}
                        >
                            Start Discussion
                        </Button>
                        {(meeting.agendaItems.length === 0 || meeting.participants.length === 0) && (
                            <p className="text-xs text-red-500 mt-2">
                                Add at least one agenda item and one participant to start a discussion.
                            </p>
                        )}
                    </form>
                </CardContent>
            </Card>
        </div>

    )
}

