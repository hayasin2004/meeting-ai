import { createMeeting } from '@/app/meetings/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import Link from 'next/link'

export default function NewMeetingPage() {
    return (
        <div className="container mx-auto py-10 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Meeting</CardTitle>
                    <CardDescription>Configure the basic settings for your AI-driven meeting.</CardDescription>
                </CardHeader>
                <form action={createMeeting}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Meeting Title</Label>
                            <Input id="title" name="title" placeholder="e.g. Q4 Marketing Strategy" required />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" name="description" placeholder="Briefly describe the goal of this meeting..." />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="format">Meeting Format</Label>
                            <Select name="format" required defaultValue="brainstorming">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a format" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="brainstorming">Brainstorming</SelectItem>
                                    <SelectItem value="debate">Debate</SelectItem>
                                    <SelectItem value="interview">Interview</SelectItem>
                                    <SelectItem value="feedback">Feedback Session</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <Link href="/dashboard">
                            <Button variant="ghost">Cancel</Button>
                        </Link>
                        <Button type="submit">Create Meeting</Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
