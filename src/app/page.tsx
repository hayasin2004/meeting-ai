'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowRight, Bot, Calendar, MessageSquare, Sparkles } from 'lucide-react'
import Link from 'next/link'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import styles from './page.module.css'

gsap.registerPlugin(useGSAP)

export default function LandingPage() {
  const container = useRef(null)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
    })
  }, [])

  useGSAP(
    () => {
      // Animation logic can be re-enabled here if needed, adapted to new classes
      // For now, we rely on CSS transitions defined in the design system
    },
    { scope: container }
  )

  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div ref={container}>
      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navContainer}>
          <Link href="/" className={styles.logo}>
            <Sparkles size={24} color="var(--accent-lime)" fill="var(--ink)" />
            Meeting AI
          </Link>

          {/* Desktop Navigation */}
          <div className={styles.navLinks}>
            {user ? (
              <>
                <Link href="/groups">
                  <NeoButton variant="ghost">グループ</NeoButton>
                </Link>
                <Link href="/dashboard">
                  <NeoButton>ダッシュボードへ</NeoButton>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login">
                  <NeoButton variant="ghost">ログイン</NeoButton>
                </Link>
                <Link href="/signup">
                  <NeoButton>無料で始める</NeoButton>
                </Link>
              </>
            )}
          </div>

          {/* Hamburger Menu Button */}
          <button
            className={styles.hamburger}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="メニュー"
          >
            <div className={`${styles.hamburgerLine} ${menuOpen ? styles.hamburgerLineOpen1 : ''}`}></div>
            <div className={`${styles.hamburgerLine} ${menuOpen ? styles.hamburgerLineOpen2 : ''}`}></div>
            <div className={`${styles.hamburgerLine} ${menuOpen ? styles.hamburgerLineOpen3 : ''}`}></div>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className={styles.mobileMenu}>
            <Link href="/" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
              トップページ
            </Link>
            {user ? (
              <>
                <Link href="/dashboard" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
                  ダッシュボード
                </Link>
                <Link href="/meetings/new" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
                  ミーティング
                </Link>
                <Link href="/groups" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
                  グループ
                </Link>
                <Link href="/dashboard?tab=profile" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
                  プロフィール
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
                  ログイン
                </Link>
                <Link href="/signup" className={styles.mobileMenuItem} onClick={() => setMenuOpen(false)}>
                  新規登録
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>
            <span className={styles.pingOrb}>
              <span className={styles.pingAnimate}></span>
              <span className={styles.pingStatic}></span>
            </span>
            Gemini 2.5 Flash 搭載
          </div>

          <h1 className={styles.heroTitle}>
            AI参加者と会議を<br />自動化しよう
          </h1>

          <p className={styles.heroSubtitle}>
            カスタマイズ可能なAIペルソナを使って、議論のシミュレーション、アイデア出し、意思決定を加速させましょう。
          </p>

          <div className={styles.heroButtons}>
            <Link href="/signup">
              <NeoButton size="lg" className="h-12 px-8 text-base">
                無料で始める <ArrowRight size={16} className="ml-2" />
              </NeoButton>
            </Link>
            <Link href="/login">
              <NeoButton variant="outline" size="lg" className="h-12 px-8 text-base">
                デモを見る
              </NeoButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.featuresSection}>
        <div className={styles.container}>
          <div className={styles.grid}>
            <NeoCard>
              <div className={styles.featureIconBox}>
                <Calendar size={24} color="var(--ink)" />
              </div>
              <h3 className={styles.featureTitle}>スマートな議題設定</h3>
              <p className={styles.featureText}>
                構造化された議題を作成し、AI参加者が会話をリードすることで、すべてのトピックを確実にカバーします。
              </p>
            </NeoCard>

            <NeoCard>
              <div className={styles.featureIconBox}>
                <Bot size={24} color="var(--ink)" />
              </div>
              <h3 className={styles.featureTitle}>カスタムペルソナ</h3>
              <p className={styles.featureText}>
                独自の役割や性格を持つAI参加者を設定し、多様な視点からのシミュレーションを行えます。
              </p>
            </NeoCard>

            <NeoCard>
              <div className={styles.featureIconBox}>
                <MessageSquare size={24} color="var(--ink)" />
              </div>
              <h3 className={styles.featureTitle}>即座に結果を出力</h3>
              <p className={styles.featureText}>
                議論の議事録や要約を即座に生成し、チームとすぐに共有できます。
              </p>
            </NeoCard>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerContent}>
            <p>© 2024 Meeting AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
