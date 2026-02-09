'use client'

import styles from './PersonalityMarquee.module.css'

const AI_PERSONALITIES = [
    '楽観的な営業',
    '厳格な法務担当',
    'クリエイティブなデザイナー',
    '慎重な経理',
    '情熱的なマーケター',
    '冷静な分析家',
    '革新的なエンジニア',
    '親しみやすいカスタマーサポート',
    '戦略的なコンサルタント',
    '柔軟なプロジェクトマネージャー',
]

export default function PersonalityMarquee() {
    return (
        <section className={styles.marqueeSection}>
            <div className={styles.container}>
                <h2 className={styles.sectionTitle}>
                    <span className={styles.titleAccent}>あなたの理想のチームメンバー</span>を選べる
                </h2>
                <p className={styles.sectionSubtitle}>
                    AIの性格を自由にカスタマイズ。必要な視点を持つメンバーを集めて、多角的な議論を。
                </p>
            </div>

            <div className={styles.marqueeWrapper}>
                <div className={styles.marqueeTrack}>
                    {/* 2セット表示して無限ループを実現 */}
                    {[...AI_PERSONALITIES, ...AI_PERSONALITIES].map((personality, index) => (
                        <div key={index} className={styles.personalityCard}>
                            <div className={styles.cardIcon}>🤖</div>
                            <div className={styles.cardText}>{personality}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
