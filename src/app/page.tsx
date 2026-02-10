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
import PersonalityMarquee from '@/components/landing/PersonalityMarquee'
import MeetingTicker from '@/components/landing/MeetingTicker'
import ProblemSolution from '@/components/landing/ProblemSolution'
import HowItWorks from '@/components/landing/HowItWorks'
import CallToAction from '@/components/landing/CallToAction'
import { BackgroundMarquee } from '@/components/landing/BackgroundMarquee'
import { PopDecorations } from '@/components/landing/PopDecorations'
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
        <BackgroundMarquee />
        <PopDecorations />
        <div className={styles.heroContent}>
          <div className={styles.badge}>
            <span className={styles.pingOrb}>
              <span className={styles.pingAnimate}></span>
              <span className={styles.pingStatic}></span>
            </span>
            🚀 いま、会議が変わる
          </div>

          <h1 className={styles.heroTitle}>
            「会議、もっと面白くできないかな?」
            <br />
            は自動化でよくね？
          </h1>

          <p className={styles.heroSubtitle}>
            一人で悩んでいたアイデアも、AIチームと一緒なら無限に広がる。いつでも、どこでも、あなたの最高のブレストパートナーが待っています。
          </p>

          <div className={styles.heroButtons}>
            <Link href="/signup">
              <NeoButton size="lg" className="h-12 px-8 text-base">
                今すぐ試してみる <ArrowRight size={16} className="ml-2" />
              </NeoButton>
            </Link>
            <Link href="/login">
              <NeoButton variant="outline" size="lg" className="h-12 px-8 text-base">
                どんな感じか見てみる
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
              <h3 className={styles.featureTitle}>深夜でも朝でも、思いついたらすぐ会議</h3>
              <p className={styles.featureText}>
                「今、この企画について話したい!」そんな時、AIチームはいつでもスタンバイ。時間を気にせず、あなたのペースで議論を進められます。
              </p>
            </NeoCard>

            <NeoCard>
              <div className={styles.featureIconBox}>
                <Bot size={24} color="var(--ink)" />
              </div>
              <h3 className={styles.featureTitle}>あなただけのドリームチーム</h3>
              <p className={styles.featureText}>
                楽観的な営業、慎重な経理、クリエイティブなデザイナー...必要な視点を持つメンバーを自由に集めて、多角的なアイデアを引き出せます。
              </p>
            </NeoCard>

            <NeoCard>
              <div className={styles.featureIconBox}>
                <MessageSquare size={24} color="var(--ink)" />
              </div>
              <h3 className={styles.featureTitle}>会議が終わったら、すぐシェア</h3>
              <p className={styles.featureText}>
                議論の内容は自動で整理。「あれ、何話したっけ?」がなくなります。チームメンバーにもサクッと共有できて、次のアクションへスムーズに。
              </p>
            </NeoCard>
          </div>
        </div>
      </section>

      {/* 新規セクション1: AIの性格マーキー */}
      <PersonalityMarquee />

      {/* 新規セクション2: 過去のミーティングタイトル */}
      <MeetingTicker />

      {/* 新規セクション3: 問題と解決策 */}
      <ProblemSolution />

      {/* 新規セクション4: 使い方ガイド */}
      <HowItWorks />

      {/* 新規セクション5: CTA */}
      <CallToAction />

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerContent}>
            <p>© 2026 Meeting AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
