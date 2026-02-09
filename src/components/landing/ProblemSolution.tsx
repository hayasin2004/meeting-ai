'use client'

import styles from './ProblemSolution.module.css'
import { X, Check } from 'lucide-react'

const PROBLEMS = [
    {
        problem: '深夜にアイデアが浮かんだけど、誰にも相談できない',
        solution: 'AIチームは24時間365日スタンバイ。思いついた瞬間に会議開始'
    },
    {
        problem: '会議のメンバーが偏っていて、多様な意見が出ない',
        solution: '営業、法務、デザイナー...必要な視点を持つAIを自由に選択'
    },
    {
        problem: '会議の内容を忘れてしまう、議事録が面倒',
        solution: '議論は自動で記録・整理。いつでも振り返れる'
    }
]

export default function ProblemSolution() {
    return (
        <section className={styles.problemSection}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2 className={styles.sectionTitle}>
                        こんな<span className={styles.titleAccent}>悩み</span>、ありませんか?
                    </h2>
                    <p className={styles.sectionSubtitle}>
                        Meeting AIが、あなたの会議の「困った」を解決します
                    </p>
                </div>

                <div className={styles.problemGrid}>
                    {PROBLEMS.map((item, index) => (
                        <div key={index} className={styles.problemCard}>
                            <div className={styles.problemSide}>
                                <div className={styles.problemBadge}>
                                    <X size={20} />
                                    <span>問題</span>
                                </div>
                                <p className={styles.problemText}>{item.problem}</p>
                            </div>

                            <div className={styles.arrow}>→</div>

                            <div className={styles.solutionSide}>
                                <div className={styles.solutionBadge}>
                                    <Check size={20} />
                                    <span>解決</span>
                                </div>
                                <p className={styles.solutionText}>{item.solution}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
