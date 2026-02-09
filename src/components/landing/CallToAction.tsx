'use client'

import Link from 'next/link'
import NeoButton from '@/components/neo/NeoButton'
import styles from './CallToAction.module.css'
import { Sparkles, ArrowRight } from 'lucide-react'

export default function CallToAction() {
    return (
        <section className={styles.ctaSection}>
            <div className={styles.container}>
                <div className={styles.ctaCard}>
                    <div className={styles.sparkleIcon}>
                        <Sparkles size={48} color="var(--accent-lime)" fill="var(--ink)" />
                    </div>

                    <h2 className={styles.ctaTitle}>
                        さあ、あなたの会議を<br />
                        <span className={styles.titleGradient}>次のレベルへ</span>
                    </h2>

                    <p className={styles.ctaSubtitle}>
                        無料で始められます。クレジットカード不要。<br />
                        今すぐAIチームとの会議を体験してみませんか?
                    </p>

                    <div className={styles.ctaButtons}>
                        <Link href="/signup">
                            <NeoButton size="lg" className={styles.primaryButton}>
                                無料で始める <ArrowRight size={20} className="ml-2" />
                            </NeoButton>
                        </Link>
                        <Link href="/login">
                            <NeoButton variant="outline" size="lg">
                                ログインして試す
                            </NeoButton>
                        </Link>
                    </div>

                    <div className={styles.features}>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>クレジットカード不要</span>
                        </div>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>いつでもキャンセル可能</span>
                        </div>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>30秒で始められる</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 装飾的な背景要素 */}
            <div className={styles.bgDecoration1}></div>
            <div className={styles.bgDecoration2}></div>
            <div className={styles.bgDecoration3}></div>
        </section>
    )
}
