'use client'

import { useState, useRef } from 'react'
import { NeoDialog, NeoDialogContent, NeoDialogTrigger } from '@/components/neo/NeoDialog'
import NeoButton from '@/components/neo/NeoButton'
import { updateProfile } from '@/app/actions/user-actions'
import styles from './dialogs.module.css'

interface ProfileEditDialogProps {
    profile: {
        id: string
        name: string | null
        bio: string | null
        statusMessage: string | null
        avatarUrl: string | null
        role: string
    }
}

export function ProfileEditDialog({ profile }: ProfileEditDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatarUrl)
    const [dragActive, setDragActive] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        try {
            await updateProfile(formData)
            setOpen(false)
        } catch (error) {
            console.error(error)
            alert('プロフィールの更新に失敗しました')
        } finally {
            setLoading(false)
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            handleFile(file)
        }
    }

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true)
        } else if (e.type === 'dragleave') {
            setDragActive(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0])
        }
    }

    const handleFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('画像ファイルを選択してください')
            return
        }
        if (file.size > 2 * 1024 * 1024) {
            alert('画像サイズは2MB以下にしてください')
            return
        }

        const reader = new FileReader()
        reader.onload = (e) => {
            const result = e.target?.result as string
            setAvatarPreview(result)
        }
        reader.readAsDataURL(file)
    }

    return (
        <NeoDialog open={open} onOpenChange={setOpen}>
            <NeoDialogTrigger asChild>
                <NeoButton variant="outline">プロフィール編集</NeoButton>
            </NeoDialogTrigger>
            <NeoDialogContent title="プロフィール編集" className="sm:max-w-[500px]">
                <form action={handleSubmit} className={styles.form}>
                    {/* Icon / Avatar Section */}
                    <div className={styles.row} style={{ alignItems: 'flex-start' }}>
                        <label className={`${styles.label} pt-2`}>アイコン画像</label>
                        <div style={{ flex: 1 }}>
                            <div
                                className={`${styles.fileUpload} ${dragActive ? styles.active : ''}`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {avatarPreview ? (
                                    <div className={styles.avatarPreview}>
                                        <img src={avatarPreview} alt="Avatar" />
                                    </div>
                                ) : (
                                    <div className={styles.avatarPlaceholder}>
                                        画像なし
                                    </div>
                                )}
                                <p className="text-xs text-muted-foreground text-center" style={{ color: '#666' }}>
                                    クリックまたは<br />ドラッグ＆ドロップ
                                </p>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                {/* Hidden input to send data to server action */}
                                <input type="hidden" name="avatarUrl" value={avatarPreview || ''} />
                            </div>
                        </div>
                    </div>

                    <div className={styles.row}>
                        <label htmlFor="name" className={styles.label}>
                            名前
                        </label>
                        <input
                            id="name"
                            name="name"
                            defaultValue={profile.name || ''}
                            placeholder={profile.name || '名前を入力'}
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.row}>
                        <label htmlFor="role" className={styles.label}>
                            役職
                        </label>
                        <select
                            name="role"
                            defaultValue={profile.role || 'USER'}
                            className={styles.select}
                        >
                            <option value="PRESIDENT">社長</option>
                            <option value="MANAGER">部長</option>
                            <option value="EMPLOYEE">平社員</option>
                            <option value="GUEST">ゲスト</option>
                            <option value="USER">ユーザー</option>
                        </select>
                    </div>

                    <div className={styles.row}>
                        <label htmlFor="statusMessage" className={styles.label}>
                            ステータス
                        </label>
                        <select
                            name="statusMessage"
                            defaultValue={profile.statusMessage || ''}
                            className={styles.select}
                        >
                            <option value="" disabled>ステータスを選択</option>
                            <option value="オンライン">🟢 オンライン</option>
                            <option value="離席中">🟡 離席中</option>
                            <option value="取り込み中">🔴 取り込み中</option>
                            <option value="会議中">📅 会議中</option>
                            <option value="休暇中">🌴 休暇中</option>
                        </select>
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="bio" className={styles.label} style={{ textAlign: 'left' }}>紹介</label>
                        <textarea
                            id="bio"
                            name="bio"
                            defaultValue={profile.bio || ''}
                            placeholder={profile.bio || "自己紹介を入力してください"}
                            className={styles.textarea}
                        />
                    </div>

                    <div className={styles.footer}>
                        <NeoButton type="button" variant="ghost" onClick={() => setOpen(false)}>キャンセル</NeoButton>
                        <NeoButton type="submit" disabled={loading}>{loading ? '保存中...' : '保存'}</NeoButton>
                    </div>
                </form>
            </NeoDialogContent>
        </NeoDialog>
    )
}
