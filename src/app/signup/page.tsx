import { signup } from '@/app/auth/actions'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import Link from 'next/link'
import styles from '../auth/auth.module.css'

export default async function SignupPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const { error } = await searchParams

    return (
        <div className={styles.container}>
            <NeoCard className={styles.card}>
                <div className={styles.header}>
                    <h1 className={styles.title}>新規登録</h1>
                    <p className={styles.description}>
                        アカウントを作成して始めましょう
                    </p>
                </div>
                <form className={styles.form}>
                    {error && (
                        <div className={styles.errorAlert}>
                            {Array.isArray(error) ? error[0] : error}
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
                        <NeoButton formAction={signup} style={{ width: '100%' }}>新規登録</NeoButton>
                        <div>
                            すでにアカウントをお持ちですか？{' '}
                            <Link href="/login" className={styles.link}>
                                ログイン
                            </Link>
                        </div>
                    </div>
                </form>
            </NeoCard>
        </div>
    )
}
