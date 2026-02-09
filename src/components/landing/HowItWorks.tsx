'use client'

import styles from './HowItWorks.module.css'
import { PlusCircle, Users, MessageCircle } from 'lucide-react'

const STEPS = [
    {
        number: 1,
        icon: PlusCircle,
        title: 'ミーティングルームを作成',
        description: 'テーマを決めて、新しい会議ルームを立ち上げます。たった30秒で準備完了。',
        color: 'var(--accent-cyan)'
    },
    {
        number: 2,
        icon: Users,
        title: 'AIメンバーを選択',
        description: '必要な視点を持つAIキャラクターを選びます。営業、法務、デザイナー...自由に組み合わせ。',
        color: 'var(--accent-magenta)'
    },
    {
        number: 3,
        icon: MessageCircle,
        title: 'ディスカッション開始',
        description: 'あとは話すだけ。AIチームが多角的な意見を出してくれます。議事録も自動生成。',
        color: 'var(--accent-lime)'
    }
]

export default function HowItWorks() {
    return (
        <section className={styles.howItWorksSection}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2 className={styles.sectionTitle}>
                        たった<span className={styles.titleAccent}>3ステップ</span>で始められる
                    </h2>
                    <p className={styles.sectionSubtitle}>
                        難しい設定は一切なし。今すぐAI会議を体験しよう
                    </p>
                </div>

                <div className={styles.stepsContainer}>
                    {STEPS.map((step, index) => {
                        const Icon = step.icon
                        return (
                            <div
                                key={index}
                                className={styles.stepWrapper}
                                style={{ '--step-color': step.color } as React.CSSProperties}
                            >
                                <div className={styles.stepCard}>
                                    <div className={styles.stepHeader}>
                                        <div className={styles.stepNumber}>
                                            {step.number}
                                        </div>
                                        <div className={styles.stepIcon}>
                                            <Icon size={40} strokeWidth={2.5} />
                                        </div>
                                    </div>

                                    <div className={styles.stepContent}>
                                        <h3 className={styles.stepTitle}>{step.title}</h3>
                                        <p className={styles.stepDescription}>{step.description}</p>
                                    </div>
                                </div>

                                {index < STEPS.length - 1 && (
                                    <div className={styles.arrowContainer}>
                                        <div className={styles.arrowLine}></div>
                                        <div className={styles.arrowHead}>▼</div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
