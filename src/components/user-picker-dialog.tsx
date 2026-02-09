'use client'

import { useState } from 'react'
import { NeoDialog, NeoDialogContent, NeoDialogTrigger } from '@/components/neo/NeoDialog'
import NeoButton from '@/components/neo/NeoButton'
import styles from './dialogs.module.css'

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
        <NeoDialog open={open} onOpenChange={setOpen}>
            <NeoDialogTrigger asChild>
                <NeoButton variant="secondary" size="sm">新規メッセージ</NeoButton>
            </NeoDialogTrigger>
            <NeoDialogContent title="新規メッセージ" className="sm:max-w-[425px]">
                <div className={styles.userList}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {users.map((user) => (
                            <div
                                key={user.id}
                                className={styles.userItem}
                                onClick={() => {
                                    onSelect(user)
                                    setOpen(false)
                                }}
                            >
                                <div className={styles.userAvatar}>
                                    {user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.name || 'ユーザー'} />
                                    ) : (
                                        <span>{user.name?.[0] || 'U'}</span>
                                    )}
                                </div>
                                <div className={styles.userInfo}>
                                    <p className={styles.userName}>{user.name || '不明なユーザー'}</p>
                                    <p className={styles.userRole}>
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
            </NeoDialogContent>
        </NeoDialog>
    )
}
