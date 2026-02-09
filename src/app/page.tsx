'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowRight, Bot, Calendar, MessageSquare, Sparkles } from 'lucide-react'
import Link from 'next/link'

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
    // ... existing GSAP code ...
  )

  return (
    <div ref={container} className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Sparkles className="w-6 h-6 text-primary" />
            Meeting AI
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/groups">
                  <Button variant="ghost">グループ</Button>
                </Link>
                <Link href="/dashboard">
                  <Button>ダッシュボードへ</Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">ログイン</Button>
                </Link>
                <Link href="/signup">
                  <Button>無料で始める</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="hero-text inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Gemini 2.5 Flash 搭載
          </div>
          <h1 className="hero-text text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            AI参加者と会議を<br className="hidden md:block" />自動化しよう
          </h1>
          <p className="hero-text text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            カスタマイズ可能なAIペルソナを使って、議論のシミュレーション、アイデア出し、意思決定を加速させましょう。
          </p>
          <div className="hero-text flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="h-12 px-8 text-base">
                無料で始める <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                デモを見る
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="feature-card p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-colors group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">スマートな議題設定</h3>
              <p className="text-muted-foreground leading-relaxed">
                構造化された議題を作成し、AI参加者が会話をリードすることで、すべてのトピックを確実にカバーします。
              </p>
            </div>
            <div className="feature-card p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-colors group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <Bot className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">カスタムペルソナ</h3>
              <p className="text-muted-foreground leading-relaxed">
                独自の役割や性格を持つAI参加者を設定し、多様な視点からのシミュレーションを行えます。
              </p>
            </div>
            <div className="feature-card p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-colors group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">即座に結果を出力</h3>
              <p className="text-muted-foreground leading-relaxed">
                議論の議事録や要約を即座に生成し、チームとすぐに共有できます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10">
        <div className="container mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>© 2024 Meeting AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
