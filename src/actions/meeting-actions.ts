'use server'

import { prisma } from '@/lib/prisma'

// ダミーのミーティングタイトル（真面目なものとふざけたものを混在）
const DUMMY_MEETING_TITLES = [
    '新製品ローンチ戦略会議',
    'お昼のメニュー大討論会',
    'Q3マーケティング戦略会議',
    '社内運動会の種目選び',
    '年次予算計画レビュー',
    'オフィスの観葉植物選定会議',
    'デジタルトランスフォーメーション推進会議',
    'コーヒーメーカー買い替え検討会',
    '顧客満足度向上施策ブレスト',
    '金曜日のおやつ何にする会議',
    'サステナビリティ推進プロジェクト',
    '猫派vs犬派 最終決戦',
    'グローバル展開戦略会議',
    '理想のリモートワーク環境を語る会',
    'セキュリティポリシー見直し会議'
]

export async function getRecentMeetingTitles(): Promise<string[]> {
    try {
        // データベースから最新のミーティングタイトルを取得
        const meetings = await prisma.meeting.findMany({
            select: {
                title: true
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 10
        })

        const realTitles = meetings.map(m => m.title)

        // 10件に満たない場合はダミーデータで埋める
        if (realTitles.length < 10) {
            const needed = 10 - realTitles.length
            const dummyTitles = DUMMY_MEETING_TITLES.slice(0, needed)
            return [...realTitles, ...dummyTitles]
        }

        return realTitles
    } catch (error) {
        console.error('Failed to fetch meeting titles:', error)
        // エラーの場合はダミーデータのみを返す
        return DUMMY_MEETING_TITLES.slice(0, 10)
    }
}
