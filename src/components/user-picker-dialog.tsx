'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'


interface User {
    id: string
    name: string | null
    email: string
    avatarUrl: string | null
    role: string
}

interface UserPickerDialogProps {
    users: User[]
    onSelect: (user: User) => void
}

export function UserPickerDialog({ users, onSelect }: UserPickerDialogProps) {
    const [open, setOpen] = useState(false)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="secondary" size="sm">新規メッセージ</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>新規メッセージ</DialogTitle>
                </DialogHeader>
                <div className="h-[300px] overflow-auto border rounded-md p-2">
                    <div className="space-y-2">
                        {users.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center gap-3 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                                onClick={() => {
                                    onSelect(user)
                                    setOpen(false)
                                }}
                            >
                                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                                    {user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.name || 'User'} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-gray-500 font-bold">
                                            {user.name?.[0] || 'U'}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-sm">{user.name || '不明なユーザー'}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {user.role === 'PRESIDENT' ? '社長' :
                                            user.role === 'MANAGER' ? '部長' :
                                                user.role === 'EMPLOYEE' ? '平社員' :
                                                    user.role === 'GUEST' ? 'ゲスト' :
                                                        user.role === 'USER' ? 'ユーザー' :
                                                            user.role}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
