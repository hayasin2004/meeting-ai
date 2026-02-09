import { login } from '@/app/auth/actions'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import Link from 'next/link'
import styles from '../auth/auth.module.css'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    // ログイン済みの場合はトップページにリダイレクト
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (session) {
        redirect('/')
    }

    const { error, message } = await searchParams

    return (
        <div className={styles.container}>
            <NeoCard className={styles.card}>
                <div className={styles.header}>
                    <h1 className={styles.title}>ログイン</h1>
                    <p className={styles.description}>
                        メールアドレスを入力してログインしてください
                    </p>
                </div>
                <form className={styles.form}>
                    {error && (
                        <div className={styles.errorAlert}>
                            {Array.isArray(error) ? error[0] : error}
                        </div>
                    )}
                    {message && (
                        <div className={styles.successAlert}>
                            {message}
                        </div>
                    )}
                    <div className={styles.inputGroup}>
                        <label htmlFor="email" className={styles.label}>メールアドレス</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="m@example.com"
                            required
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="password" className={styles.label}>パスワード</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.footer}>
                        <NeoButton formAction={login} style={{ width: '100%' }}>ログイン</NeoButton>
                        <div>
                            アカウントをお持ちでないですか？{' '}
                            <Link href="/signup" className={styles.link}>
                                新規登録
                            </Link>
                        </div>
                    </div>
                </form>
            </NeoCard>
        </div>
    )
}
