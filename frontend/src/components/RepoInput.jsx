import { useState } from 'react'

const EXAMPLES = [
    { name: 'Flask',   url: 'https://github.com/pallets/flask',     lang: 'Python' },
    { name: 'FastAPI', url: 'https://github.com/tiangolo/fastapi',  lang: 'Python' },
    { name: 'Express', url: 'https://github.com/expressjs/express', lang: 'JS'     },
    { name: 'Vue.js',  url: 'https://github.com/vuejs/vue',         lang: 'JS'     },
]

const SAMPLE_FILES = [
    { path: '/app/routes/analyze.py',            role: 'Async job queue & SSE progress stream' },
    { path: '/app/services/code_parser.py',      role: 'Git clone & AST-safe file extraction' },
    { path: '/app/services/embedding_service.py',role: 'BGE-small embeddings & cross-encoder rerank' },
    { path: '/app/services/llm_service.py',      role: 'Parallel architecture, docs & Mermaid prompts' },
]

export default function RepoInput({ onSubmit, isLoading }) {
    const [url, setUrl] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (url.trim()) onSubmit(url.trim())
    }

    return (
        <div className="space-y-8">
            {/* ── Left-aligned Header ──────────────────────────── */}
            <section className="space-y-2 max-w-2xl">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    Map any GitHub repository
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    Clone a repository to inspect its architecture, generate technical documentation, render system diagrams, and query source files with RAG.
                </p>
            </section>

            {/* ── Primary Action: GitHub URL Form ──────────────── */}
            <section className="surface-card">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label
                            htmlFor="repo-url-input"
                            className="block text-sm font-medium text-[var(--text-primary)]"
                        >
                            GitHub repository URL
                        </label>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1 min-w-0">
                                <span
                                    className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--text-muted)]"
                                    aria-hidden="true"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
                                    </svg>
                                </span>
                                <input
                                    id="repo-url-input"
                                    type="url"
                                    value={url}
                                    onChange={e => setUrl(e.target.value)}
                                    placeholder="https://github.com/owner/repository"
                                    className="field-input ps-9 font-mono text-sm"
                                    disabled={isLoading}
                                    autoComplete="url"
                                    spellCheck={false}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || !url.trim()}
                                className="btn-primary sm:px-6"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                                            <path className="opacity-85" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                        </svg>
                                        Analyzing…
                                    </>
                                ) : (
                                    <>
                                        Analyze repository
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                                        </svg>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Quick examples */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-subtle)]">
                        <span className="text-xs text-[var(--text-muted)] me-1">Sample repositories:</span>
                        {EXAMPLES.map(r => (
                            <button
                                key={r.name}
                                type="button"
                                onClick={() => setUrl(r.url)}
                                disabled={isLoading}
                                className="btn-secondary min-h-7 py-1 px-2.5 text-xs"
                            >
                                <span>{r.name}</span>
                                <span className="font-mono text-[0.7rem] text-[var(--text-muted)]">{r.lang}</span>
                            </button>
                        ))}
                    </div>
                </form>
            </section>

            {/* ── Real Product Preview: Architecture & Output ─── */}
            <section className="surface-card space-y-4" aria-label="Sample analysis workspace preview">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">Workspace output preview</span>
                        <span className="badge font-mono whitespace-nowrap">anishek1/Logic-Lens</span>
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">Architecture diagram · Key files · Source-cited chat</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Architecture diagram preview */}
                    <div className="md:col-span-7 min-w-0 surface-subcard flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[var(--text-secondary)]">Architecture map</span>
                            <span className="font-mono text-[0.7rem] text-[var(--text-muted)]">flowchart TB</span>
                        </div>

                        <div className="w-full min-w-0 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4 overflow-x-auto">
                            <svg
                                viewBox="0 0 520 220"
                                className="w-full min-w-[320px] h-auto"
                                role="img"
                                aria-label="Sample repository architecture flow showing client request through router, parser, embeddings, and LLM service"
                            >
                                {/* Connector lines */}
                                <g stroke="var(--border-strong)" strokeWidth="1.5" fill="none">
                                    <path d="M132 52 H188" />
                                    <path d="M312 52 H368" />
                                    <path d="M250 76 V116" />
                                    <path d="M250 116 H100 V142" />
                                    <path d="M250 116 V142" />
                                    <path d="M250 116 H400 V142" />
                                </g>
                                {/* Arrow heads */}
                                <g fill="var(--accent-text)">
                                    <polygon points="188,52 181,48 181,56" />
                                    <polygon points="368,52 361,48 361,56" />
                                    <polygon points="100,142 96,135 104,135" />
                                    <polygon points="250,142 246,135 254,135" />
                                    <polygon points="400,142 396,135 404,135" />
                                </g>

                                {/* Top row */}
                                <g>
                                    <rect x="16" y="28" width="116" height="48" rx="6" fill="var(--bg-elevated)" stroke="var(--border-default)" />
                                    <text x="74" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">GitHub Repo</text>
                                    <text x="74" y="64" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">git clone</text>

                                    <rect x="188" y="28" width="124" height="48" rx="6" fill="var(--accent-tint)" stroke="var(--accent-border)" />
                                    <text x="250" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">Analyze Pipeline</text>
                                    <text x="250" y="64" textAnchor="middle" fill="var(--accent-text)" fontSize="10" fontFamily="monospace">/api/analyze</text>

                                    <rect x="368" y="28" width="136" height="48" rx="6" fill="var(--bg-elevated)" stroke="var(--border-default)" />
                                    <text x="436" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">SSE Stream</text>
                                    <text x="436" y="64" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">progress: 100%</text>
                                </g>

                                {/* Bottom row */}
                                <g>
                                    <rect x="28" y="142" width="144" height="52" rx="6" fill="var(--bg-elevated)" stroke="var(--border-default)" />
                                    <text x="100" y="164" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">CodeParser</text>
                                    <text x="100" y="180" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">11 languages</text>

                                    <rect x="184" y="142" width="132" height="52" rx="6" fill="var(--bg-elevated)" stroke="var(--border-default)" />
                                    <text x="250" y="164" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">Vector Index</text>
                                    <text x="250" y="180" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">ChromaDB + rerank</text>

                                    <rect x="328" y="142" width="144" height="52" rx="6" fill="var(--bg-elevated)" stroke="var(--border-default)" />
                                    <text x="400" y="164" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">Docs &amp; RAG Chat</text>
                                    <text x="400" y="180" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">top-5 citations</text>
                                </g>
                            </svg>
                        </div>
                    </div>

                    {/* Extracted files + cited query preview */}
                    <div className="md:col-span-5 min-w-0 surface-subcard flex flex-col gap-3">
                        <span className="text-xs font-medium text-[var(--text-secondary)]">Indexed entry points</span>

                        <div className="divide-y divide-[var(--border-subtle)] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                            {SAMPLE_FILES.map(f => (
                                <div key={f.path} className="px-3 py-2 space-y-0.5">
                                    <div className="file-path truncate">{f.path}</div>
                                    <div className="text-xs text-[var(--text-secondary)] truncate">{f.role}</div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-auto rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 space-y-1">
                            <div className="text-xs font-medium text-[var(--text-primary)]">
                                How are code chunks reranked before answering?
                            </div>
                            <div className="text-xs text-[var(--text-secondary)]">
                                Bi-encoder pulls 20 candidates; cross-encoder scores top 5 in <span className="file-path">embedding_service.py</span>.
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
