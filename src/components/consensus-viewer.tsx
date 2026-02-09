'use client'

import { useState } from 'react'
import { Bot, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { DiscussionViewer } from '@/components/discussion-viewer'
import styles from './meeting-widgets.module.css'

interface ModelResult {
    modelName: string
    content: string
    status: 'success' | 'skipped' | 'error'
    error?: string
}

interface ConsensusViewerProps {
    results: ModelResult[]
}

export function ConsensusViewer({ results }: ConsensusViewerProps) {
    const [activeTab, setActiveTab] = useState<string>(results[0]?.modelName || '')

    if (!results || results.length === 0) {
        return null
    }

    const currentResult = results.find(r => r.modelName === activeTab)

    return (
        <div className={styles.consensusCard}>
            <div className={styles.consensusHeader}>
                <Bot size={24} color="var(--accent-purple)" />
                <div className={styles.consensusTitle}>マルチモデル合意形成 (Consensus)</div>
            </div>
            <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#666' }}>
                複数のAIモデルによる議論シミュレーション結果を比較します。
            </div>

            <div className={styles.tabList}>
                {results.map((result) => (
                    <button
                        key={result.modelName}
                        className={`${styles.tabTrigger} ${activeTab === result.modelName ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab(result.modelName)}
                    >
                        {result.modelName}
                        {result.status === 'error' && <AlertTriangle size={14} color="#ef4444" />}
                        {result.status === 'success' && <CheckCircle2 size={14} color="#10b981" />}
                    </button>
                ))}
            </div>

            {currentResult && (
                <div>
                    {currentResult.status === 'skipped' ? (
                        <div style={{ padding: '1rem', backgroundColor: '#fefce8', border: '1px solid #fef08a', borderRadius: '4px', color: '#854d0e' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                                <AlertTriangle size={16} />
                                スキップされました
                            </div>
                            <div style={{ fontSize: '0.875rem' }}>
                                APIキーが設定されていないため、このモデルでの生成はスキップされました。
                            </div>
                        </div>
                    ) : currentResult.status === 'error' ? (
                        <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', color: '#991b1b' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                                <AlertTriangle size={16} />
                                エラーが発生しました
                            </div>
                            <div style={{ fontSize: '0.875rem' }}>
                                {currentResult.error || '不明なエラー'}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <DiscussionViewer content={currentResult.content} />
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
