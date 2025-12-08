'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ThemeToggle } from '@/components/theme-toggle'
import { ProfileEditDialog } from '@/components/profile-edit-dialog'
import { DMChatView } from '@/components/dm-chat-view'
import { UserPickerDialog } from '@/components/user-picker-dialog'

interface DashboardViewProps {
    meetings: any[]
    currentProfile: any
    users: any[] // All users for picker
    recentConversations: any[]
}

export function DashboardView({ meetings, currentProfile, users, recentConversations }: DashboardViewProps) {
    const [selectedChatUser, setSelectedChatUser] = useState<any | null>(null)
    const [chatOpen, setChatOpen] = useState(false)

    const canCreateMeeting = ['PRESIDENT', 'MANAGER'].includes(currentProfile.role)

    const openChat = (user: any) => {
        setSelectedChatUser(user)
        setChatOpen(true)
    }

    // Filter out current user from "New Message" list
    const otherUsers = users.filter(u => u.userId !== currentProfile.userId)

    return (
        <div className="container mx-auto py-10 space-y-8">
            {/* Header Section */}
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Meeting AI</h1>
                    <p className="text-muted-foreground mt-1">Manage your meetings and communications.</p>
                </div>
                <div className="flex gap-4 items-center">
                    <ThemeToggle />
                    {canCreateMeeting ? (
                        <Link href="/meetings/new">
                            <Button>新規ミーティング作成</Button>
                        </Link>
                    ) : (
                        <Button disabled variant="secondary" title="Only Managers can create meetings">
                            新規ミーティング作成 (Restricted)
                        </Button>
                    )}
                </div>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="messages">Messages</TabsTrigger>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                </TabsList>

                {/* Overview Tab (Meetings) */}
                <TabsContent value="overview" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {/* Stats Cards could go here */}
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{meetings.length}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Your Role</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold capitalize">{currentProfile.role.toLowerCase()}</div>
                            </CardContent>
                        </Card>
                    </div>

                    <h2 className="text-xl font-semibold mt-6 mb-4">Recent Meetings</h2>
                    {meetings.length === 0 ? (
                        <Card className="bg-muted/50 border-dashed">
                            <CardContent className="py-10 text-center">
                                <p className="text-muted-foreground">No meetings found.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {meetings.map((meeting: any) => (
                                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <CardTitle className="line-clamp-1 text-lg">{meeting.title}</CardTitle>
                                            <Badge variant="outline">{meeting.format}</Badge>
                                        </div>
                                        <CardDescription>{new Date(meeting.createdAt).toLocaleDateString()}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px]">{meeting.description || '説明なし'}</p>
                                    </CardContent>
                                    <CardFooter>
                                        <Link href={`/meetings/${meeting.id}`} className="w-full">
                                            <Button variant="secondary" className="w-full">詳細を見る</Button>
                                        </Link>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                {/* Messages Tab */}
                <TabsContent value="messages" className="space-y-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Direct Messages</CardTitle>
                            <UserPickerDialog users={otherUsers} onSelect={openChat} />
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-2">
                                {recentConversations.length === 0 && (
                                    <p className="text-center text-muted-foreground py-10">No recent conversations.</p>
                                )}
                                {recentConversations.map((convo: any) => {
                                    // convo contains { profile, lastMessage }
                                    const partner = convo.profile
                                    if (!partner) return null
                                    return (
                                        <div
                                            key={partner.id}
                                            onClick={() => openChat(partner)}
                                            className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted cursor-pointer transition-colors"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden shrink-0">
                                                {partner.avatarUrl ? (
                                                    <img src={partner.avatarUrl} alt={partner.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="flex items-center justify-center h-full text-gray-500 font-bold text-lg">
                                                        {partner.name?.[0] || 'U'}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start">
                                                    <h4 className="font-semibold truncate">{partner.name || 'Unknown User'}</h4>
                                                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                                                        {new Date(convo.lastMessage.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground truncate">{convo.lastMessage.content}</p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>My Profile</CardTitle>
                            <CardDescription>Manage your public profile information.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden shrink-0 border-2 border-border">
                                    {currentProfile.avatarUrl ? (
                                        <img src={currentProfile.avatarUrl} alt={currentProfile.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-gray-500 font-bold text-3xl">
                                            {currentProfile.name?.[0] || 'U'}
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-bold">{currentProfile.name}</h3>
                                    <div className="flex gap-2">
                                        <Badge>{currentProfile.role}</Badge>
                                        {currentProfile.statusMessage && (
                                            <Badge variant="outline" className="font-normal">
                                                {currentProfile.statusMessage}
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-muted-foreground">{currentProfile.email}</p>
                                </div>
                            </div>

                            {currentProfile.bio && (
                                <div className="bg-muted p-4 rounded-lg">
                                    <h4 className="font-semibold mb-2 text-sm">Bio</h4>
                                    <p className="text-sm">{currentProfile.bio}</p>
                                </div>
                            )}
                        </CardContent>
                        <CardFooter>
                            <ProfileEditDialog profile={currentProfile} />
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Chat Dialog */}
            <Dialog open={chatOpen} onOpenChange={setChatOpen}>
                <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
                    {selectedChatUser && (
                        <DMChatView
                            myProfileId={currentProfile.id}
                            otherProfile={selectedChatUser}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
