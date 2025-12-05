'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Bot, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { DiscussionViewer } from '@/components/discussion-viewer'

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
    if (!results || results.length === 0) {
        return null
    }

    return (
        <Card className="w-full mt-8 border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-white to-indigo-50/20 dark:from-gray-900 dark:to-indigo-900/10">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Bot className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    <CardTitle>マルチモデル合意形成 (Consensus)</CardTitle>
                </div>
                <CardDescription>
                    複数のAIモデルによる議論シミュレーション結果を比較します。
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue={results[0]?.modelName} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-6">
                        {results.map((result) => (
                            <TabsTrigger
                                key={result.modelName}
                                value={result.modelName}
                                className="data-[state=active]:bg-indigo-100 dark:data-[state=active]:bg-indigo-900/50 data-[state=active]:text-indigo-900 dark:data-[state=active]:text-indigo-100"
                            >
                                {result.modelName}
                                {result.status === 'error' && <AlertTriangle className="w-3 h-3 ml-2 text-red-500" />}
                                {result.status === 'success' && <CheckCircle2 className="w-3 h-3 ml-2 text-emerald-500" />}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {results.map((result) => (
                        <TabsContent key={result.modelName} value={result.modelName} className="mt-0">
                            {result.status === 'skipped' ? (
                                <Alert className="bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800">
                                    <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                                    <AlertTitle>スキップされました</AlertTitle>
                                    <AlertDescription>
                                        APIキーが設定されていないため、このモデルでの生成はスキップされました。
                                    </AlertDescription>
                                </Alert>
                            ) : result.status === 'error' ? (
                                <Alert variant="destructive">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>エラーが発生しました</AlertTitle>
                                    <AlertDescription>{result.error || '不明なエラー'}</AlertDescription>
                                </Alert>
                            ) : (
                                <div className="space-y-4">
                                    <DiscussionViewer content={result.content} />
                                </div>
                            )}
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    )
}
