import { lazy, Suspense, useState } from 'react'
import API_BASE from './config'
import Header from './components/Header'
import RepoInput from './components/RepoInput'
import LoadingProgress from './components/LoadingProgress'
import './App.css'

const AnalysisResults = lazy(() => import('./components/AnalysisResults'))
const ChatPanel       = lazy(() => import('./components/ChatPanel'))

function TabFallback() {
    return (
        <div className="surface-card flex items-center justify-center py-12">
            <span className="text-sm text-[var(--text-muted)]">Loading view…</span>
        </div>
    )
}

function App() {
    const [analysisData,  setAnalysisData]  = useState(null)
    const [isAnalyzing,   setIsAnalyzing]   = useState(false)
    const [currentJobId,  setCurrentJobId]  = useState(null)
    const [completedJobId,setCompletedJobId]= useState(null)
    const [error,         setError]         = useState(null)
    const [activeTab,     setActiveTab]     = useState('analyze')
    const [darkMode,      setDarkMode]      = useState(true)

    /* ── Handlers ─────────────────────────────────────────── */
    const handleAnalysis = async (repoUrl) => {
        setIsAnalyzing(true)
        setError(null)
        setAnalysisData(null)
        setCompletedJobId(null)
        setActiveTab('analyze')

        try {
            const res  = await fetch(`${API_BASE}/api/analyze/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ repo_url: repoUrl }),
            })
            const data = await res.json()
            if (data.job_id) {
                setCurrentJobId(data.job_id)
            } else {
                throw new Error('Failed to start analysis')
            }
        } catch (err) {
            setError(err.message)
            setIsAnalyzing(false)
        }
    }

    const handleAnalysisComplete = async () => {
        const jobId = currentJobId
        try {
            const res = await fetch(`${API_BASE}/api/analyze/results/${jobId}`)
            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                throw new Error(err.detail || `Server error ${res.status}`)
            }
            const data = await res.json()
            setAnalysisData(data)
            setCompletedJobId(jobId)
            setActiveTab('chat')
        } catch (err) {
            setError(err.message || 'Failed to fetch results')
        } finally {
            setIsAnalyzing(false)
            setCurrentJobId(null)
        }
    }

    const handleAnalysisError = (msg) => {
        setError(msg)
        setIsAnalyzing(false)
        setCurrentJobId(null)
    }

    const toggleTheme = () => {
        setDarkMode(d => !d)
        document.documentElement.classList.toggle('light')
    }

    /* ── Render ───────────────────────────────────────────── */
    return (
        <div className="min-h-dvh grid grid-rows-[auto_1fr_auto] grid-cols-[minmax(0,1fr)] bg-[var(--bg-base)]">
            <Header darkMode={darkMode} onToggleTheme={toggleTheme}/>

            <main className="content-grid flex-1 pb-12">

                {/* ── Tab bar ─────────────────────────────── */}
                <div className="py-4 border-b border-[var(--border-subtle)] mb-6">
                    <div className="tab-strip" role="tablist" aria-label="Workspace mode">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'analyze'}
                            onClick={() => setActiveTab('analyze')}
                            className="tab-btn"
                        >
                            <svg className="w-4 h-4 flex-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                            </svg>
                            Analyze
                        </button>

                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'chat'}
                            onClick={() => analysisData && setActiveTab('chat')}
                            disabled={!analysisData}
                            className="tab-btn"
                            title={!analysisData ? 'Analyze a repository first' : 'Chat with the codebase'}
                        >
                            <svg className="w-4 h-4 flex-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                            </svg>
                            Chat with Code
                            {analysisData && (
                                <span className="badge badge-ok">Ready</span>
                            )}
                        </button>
                    </div>
                </div>

                {/* ── Analyze tab ─────────────────────────── */}
                {activeTab === 'analyze' && (
                    <div className="space-y-6">

                        {/* Error banner */}
                        {error && (
                            <div className="notice-err" role="alert">
                                <svg className="w-4 h-4 flex-none mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.667 1.73-3L13.73 4c-.77-1.333-2.69-1.333-3.46 0L3.34 16c-.77 1.333.19 3 1.73 3z"/>
                                </svg>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm">Analysis failed</p>
                                    <p className="text-xs mt-1 font-mono break-all opacity-90">{error}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setError(null)}
                                    className="btn-ghost px-2 py-1 text-xs flex-none"
                                    aria-label="Dismiss error"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}

                        {/* Input or loading */}
                        {!isAnalyzing && <RepoInput onSubmit={handleAnalysis} isLoading={false}/>}
                        {isAnalyzing && currentJobId && (
                            <LoadingProgress
                                jobId={currentJobId}
                                onComplete={handleAnalysisComplete}
                                onError={handleAnalysisError}
                            />
                        )}

                        {/* Success CTA + results */}
                        {analysisData && !isAnalyzing && (
                            <>
                                <div className="surface-subcard flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <span className="w-2 h-2 rounded-[2px] bg-[var(--status-ok)] flex-none" aria-hidden="true"/>
                                        <div>
                                            <p className="text-sm font-semibold text-[var(--text-primary)]">Analysis complete</p>
                                            <p className="text-xs text-[var(--text-secondary)]">Vector index built — RAG chat is ready.</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('chat')}
                                        className="btn-primary"
                                    >
                                        Chat with Code
                                    </button>
                                </div>
                                <Suspense fallback={<TabFallback />}>
                                    <AnalysisResults data={analysisData}/>
                                </Suspense>
                            </>
                        )}
                    </div>
                )}

                {/* ── Chat tab ────────────────────────────── */}
                {activeTab === 'chat' && (
                    <Suspense fallback={<TabFallback />}>
                        <ChatPanel
                            context={analysisData}
                            jobId={completedJobId}
                            onBackToAnalysis={() => setActiveTab('analyze')}
                        />
                    </Suspense>
                )}
            </main>

            <footer className="content-grid border-t border-[var(--border-subtle)]">
                <div className="py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>LogicLens · Code Intelligence</span>
                    <span>Built by Anishekh Prasad</span>
                </div>
            </footer>
        </div>
    )
}

export default App
