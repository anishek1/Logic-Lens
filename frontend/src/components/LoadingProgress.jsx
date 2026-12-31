import { useEffect, useState, useRef } from 'react'

const STEPS = [
    { id: 'clone',   label: 'Cloning Repository',    sub: 'Fetching source from GitHub',         pct: 10 },
    { id: 'index',   label: 'Building Vector Index', sub: 'Embedding code chunks for RAG',       pct: 25 },
    { id: 'analyze', label: 'AI Analysis',           sub: 'Inspecting architecture and stack',   pct: 30 },
    { id: 'docs',    label: 'Generating Docs',       sub: 'Writing Markdown documentation',      pct: 70 },
    { id: 'diagram', label: 'Creating Diagrams',     sub: 'Building architecture diagrams',      pct: 90 },
]

function stepFromProgress(p) {
    for (let i = STEPS.length - 1; i >= 0; i--) {
        if (p >= STEPS[i].pct) return i
    }
    return 0
}

export default function LoadingProgress({ jobId, onComplete, onError }) {
    const [progress, setProgress] = useState(0)
    const [stepIdx,  setStepIdx]  = useState(0)
    const [status,   setStatus]   = useState('connecting')

    const onCompleteRef = useRef(onComplete)
    const onErrorRef    = useRef(onError)
    useEffect(() => { onCompleteRef.current = onComplete; onErrorRef.current = onError })

    useEffect(() => {
        if (!jobId) return
        const es = new EventSource(`${import.meta.env.VITE_API_URL || ''}/api/analyze/stream/${jobId}`)

        es.onmessage = (e) => {
            let d
            try {
                d = JSON.parse(e.data)
            } catch (err) {
                console.error('LoadingProgress: malformed SSE payload', err, e.data)
                return
            }

            setProgress(d.progress || 0)
            setStepIdx(stepFromProgress(d.progress || 0))
            setStatus(d.status)

            if (d.status === 'completed') {
                es.close()
                onCompleteRef.current?.()
            } else if (d.status === 'failed') {
                es.close()
                onErrorRef.current?.(d.error || 'Analysis failed')
            }
        }

        es.onerror = () => {
            setStatus('error')
            es.close()
            onErrorRef.current?.('Connection to server lost. Please refresh.')
        }

        return () => es.close()
    }, [jobId])

    const currentStep = STEPS[stepIdx]

    return (
        <section className="surface-card max-w-xl space-y-6" aria-live="polite">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">Analyzing repository</h2>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                        {currentStep?.sub ?? 'Starting…'}
                    </p>
                </div>
                <span className="font-mono text-sm font-semibold text-[var(--accent-text)] tabular">
                    {progress}%
                </span>
            </div>

            {/* Progress bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-xs text-[var(--text-muted)]">
                    <span>{currentStep?.label}</span>
                    <span className="tabular">{stepIdx + 1} / {STEPS.length}</span>
                </div>
                <div className="h-2 rounded-[4px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden">
                    <div
                        className="h-full bg-[var(--accent-solid)] transition-[width] duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Step list */}
            <ol className="space-y-2">
                {STEPS.map((step, i) => {
                    const done    = i < stepIdx
                    const current = i === stepIdx
                    return (
                        <li
                            key={step.id}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-[6px] border ${
                                current
                                    ? 'bg-[var(--accent-tint)] border-[var(--accent-border)]'
                                    : done
                                        ? 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                                        : 'bg-transparent border-transparent'
                            }`}
                        >
                            <div
                                className={`flex-none w-5 h-5 rounded-[4px] flex items-center justify-center border ${
                                    done
                                        ? 'bg-[var(--status-ok-bg)] border-[var(--status-ok)] text-[var(--status-ok)]'
                                        : current
                                            ? 'bg-[var(--bg-surface)] border-[var(--accent-text)] text-[var(--accent-text)]'
                                            : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-muted)]'
                                }`}
                            >
                                {done ? (
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                                    </svg>
                                ) : (
                                    <span className="font-mono text-[0.7rem] font-semibold tabular">{i + 1}</span>
                                )}
                            </div>

                            <span className={`text-sm font-medium ${
                                done    ? 'text-[var(--text-primary)]' :
                                current ? 'text-[var(--text-primary)]' :
                                          'text-[var(--text-muted)]'
                            }`}>
                                {step.label}
                            </span>

                            {current && (
                                <span className="ms-auto text-xs text-[var(--accent-text)] font-medium">
                                    Running
                                </span>
                            )}
                            {done && (
                                <span className="ms-auto text-xs text-[var(--status-ok)]">
                                    Done
                                </span>
                            )}
                        </li>
                    )
                })}
            </ol>

            {status === 'error' && (
                <div className="notice-err text-sm" role="alert">
                    Connection lost — please refresh and try again.
                </div>
            )}
        </section>
    )
}
