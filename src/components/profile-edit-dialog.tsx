'use client'

import { useState, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { updateProfile } from '@/app/actions/user-actions'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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

    // Hidden input ref for file handling but we use FormData for submission mostly? 
    // Actually standard forms handle file inputs well if name is set.
    // BUT we need to convert to Base64 to store in "avatarUrl" String field, unless we change backend.
    // User asked for "Drop and Drop".
    // I will use a hidden input and JS to read file -> DataURL -> put into hidden text input for "avatarUrl".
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
        // Basic validation: image only, size limit (e.g. 5MB for base64 string safety in Postgres? 1MB is safer for string column)
        // A huge string in DB is bad practice but requested feature implies it without storage bucket.
        // Let's limit to 2MB.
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">プロフィール編集</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>プロフィール編集</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="grid gap-6 py-4">
                    {/* Icon / Avatar Section */}
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label className="text-right pt-2">アイコン画像</Label>
                        <div className="col-span-3">
                            <div
                                className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${dragActive ? 'border-primary bg-primary/10' : 'border-gray-300 hover:border-primary'}`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {avatarPreview ? (
                                    <div className="w-20 h-20 rounded-full overflow-hidden border">
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    </div>
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                                        No Image
                                    </div>
                                )}
                                <p className="text-xs text-muted-foreground text-center">
                                    クリックまたは<br />ドラッグ＆ドロップ
                                </p>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                {/* Hidden input to send data to server action */}
                                <input type="hidden" name="avatarUrl" value={avatarPreview || ''} />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">
                            名前
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={profile.name || ''}
                            placeholder={profile.name || '名前を入力'}
                            className="col-span-3"
                        />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="role" className="text-right">
                            役職
                        </Label>
                        <div className="col-span-3">
                            <Select name="role" defaultValue={profile.role || 'USER'}>
                                <SelectTrigger>
                                    <SelectValue placeholder={profile.role || "役職を選択"} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PRESIDENT">社長</SelectItem>
                                    <SelectItem value="MANAGER">部長</SelectItem>
                                    <SelectItem value="EMPLOYEE">平社員</SelectItem>
                                    <SelectItem value="GUEST">ゲスト</SelectItem>
                                    <SelectItem value="USER">ユーザー</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="statusMessage" className="text-right">
                            ステータス
                        </Label>
                        <div className="col-span-3">
                            <Select name="statusMessage" defaultValue={profile.statusMessage || ''}>
                                <SelectTrigger>
                                    <SelectValue placeholder={profile.statusMessage || "ステータスを選択"} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="オンライン">🟢 オンライン</SelectItem>
                                    <SelectItem value="離席中">🟡 離席中</SelectItem>
                                    <SelectItem value="取り込み中">🔴 取り込み中</SelectItem>
                                    <SelectItem value="会議中">📅 会議中</SelectItem>
                                    <SelectItem value="休暇中">🌴 休暇中</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="bio">紹介</Label>
                        <Textarea
                            id="bio"
                            name="bio"
                            defaultValue={profile.bio || ''}
                            placeholder={profile.bio || "自己紹介を入力してください"}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>キャンセル</Button>
                        <Button type="submit" disabled={loading}>{loading ? '保存中...' : '保存'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
