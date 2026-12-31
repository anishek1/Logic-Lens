import { lazy, Suspense, useState } from 'react'

const MermaidDiagram   = lazy(() => import('./MermaidDiagram'))
const MarkdownRenderer = lazy(() => import('./MarkdownRenderer'))

const COMPLEXITY_CONFIG = {
    low:     { label: 'Low',     cls: 'badge-ok' },
    medium:  { label: 'Medium',  cls: 'badge-warn' },
    high:    { label: 'High',    cls: 'badge-err' },
    unknown: { label: 'Unknown', cls: 'badge-accent' },
}

const SECTIONS = [
    { id: 'overview',     label: 'Overview' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'diagrams',     label: 'Diagrams' },
    { id: 'docs',         label: 'Docs' },
    { id: 'onboarding',   label: 'Week 1 Guide' },
]

const DIAGRAM_TYPES = [
    { id: 'architecture',  label: 'Architecture' },
    { id: 'class_diagram', label: 'Class' },
    { id: 'flowchart',     label: 'Flowchart' },
]

function ChunkFallback({ label }) {
    return (
        <div className="flex items-center justify-center min-h-[200px] text-sm text-[var(--text-muted)]">
            {label}
        </div>
    )
}

export default function AnalysisResults({ data }) {
    const [section, setSection] = useState('overview')
    const [diagram, setDiagram] = useState('architecture')

    const { analysis, documentation, diagrams } = data
    const complexity = COMPLEXITY_CONFIG[analysis?.complexity] ?? COMPLEXITY_CONFIG.unknown
    const parseFailed = analysis?.overview === 'Analysis completed but response could not be parsed.'

    return (
        <div className="space-y-6">
            {parseFailed && (
                <div className="notice-warn text-sm" role="status">
                    <span>LLM response was malformed. Re-analyze for cleaner structured output.</span>
                </div>
            )}

            {/* Section tabs */}
            <div className="border-b border-[var(--border-subtle)] pb-2">
                <div className="tab-strip" role="tablist" aria-label="Analysis sections">
                    {SECTIONS.map(s => (
                        <button
                            key={s.id}
                            type="button"
                            role="tab"
                            aria-selected={section === s.id}
                            onClick={() => setSection(s.id)}
                            className="tab-btn"
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Overview ───────────────────────────────────── */}
            {section === 'overview' && (
                <div className="space-y-4">
                    <div className="surface-card space-y-2">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                            <h2 className="text-xl font-bold text-[var(--text-primary)] leading-snug flex-1 min-w-0">
                                {analysis?.overview || 'Project Overview'}
                            </h2>
                            <span className={`badge ${complexity.cls} flex-none`}>
                                {complexity.label} complexity
                            </span>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {analysis?.purpose || 'No description available.'}
                        </p>
                    </div>

                    {/* Stack summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="surface-card p-4 space-y-2.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                                Languages
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                                {analysis?.technologies?.languages?.length
                                    ? analysis.technologies.languages.map(l => (
                                        <span key={l} className="badge badge-accent">{l}</span>
                                    ))
                                    : <span className="text-xs text-[var(--text-muted)]">—</span>
                                }
                            </div>
                        </div>

                        <div className="surface-card p-4 space-y-2.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                                Frameworks
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                                {analysis?.technologies?.frameworks?.length
                                    ? analysis.technologies.frameworks.map(f => (
                                        <span key={f} className="badge">{f}</span>
                                    ))
                                    : <span className="text-xs text-[var(--text-muted)]">—</span>
                                }
                            </div>
                        </div>

                        <div className="surface-card p-4 space-y-2.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                                Libraries
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                                {analysis?.technologies?.libraries?.length
                                    ? analysis.technologies.libraries.slice(0, 6).map(l => (
                                        <span key={l} className="badge">{l}</span>
                                    ))
                                    : <span className="text-xs text-[var(--text-muted)]">—</span>
                                }
                            </div>
                        </div>
                    </div>

                    {/* Key files */}
                    {analysis?.key_files?.length > 0 && (
                        <div className="surface-card space-y-3">
                            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Key files</h3>
                            <div className="divide-y divide-[var(--border-subtle)]">
                                {analysis.key_files.slice(0, 8).map((f, i) => (
                                    <div key={i} className="py-2.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                                        <span className="file-path sm:w-56 flex-none truncate">/{f.path}</span>
                                        <span className="text-sm text-[var(--text-secondary)] leading-relaxed">{f.purpose}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Strengths + Improvements */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {analysis?.strengths?.length > 0 && (
                            <div className="surface-card space-y-3">
                                <h3 className="text-sm font-semibold text-[var(--status-ok)]">Strengths</h3>
                                <ul className="space-y-2">
                                    {analysis.strengths.map((s, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                                            <span className="text-[var(--status-ok)] flex-none" aria-hidden="true">+</span>
                                            <span>{s}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {analysis?.improvements?.length > 0 && (
                            <div className="surface-card space-y-3">
                                <h3 className="text-sm font-semibold text-[var(--status-warn)]">Suggested improvements</h3>
                                <ul className="space-y-2">
                                    {analysis.improvements.map((s, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                                            <span className="text-[var(--status-warn)] flex-none" aria-hidden="true">!</span>
                                            <span>{s}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Architecture ──────────────────────────────── */}
            {section === 'architecture' && (
                <div className="space-y-4">
                    <div className="surface-card space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Architecture pattern</p>
                        <h2 className="text-xl font-bold text-[var(--text-primary)]">
                            {analysis?.architecture?.pattern || 'N/A'}
                        </h2>
                    </div>

                    <div className="surface-card space-y-3">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Components</h3>
                        <div className="flex flex-wrap gap-2">
                            {analysis?.architecture?.components?.length
                                ? analysis.architecture.components.map((c, i) => (
                                    <span key={i} className="badge">{c}</span>
                                ))
                                : <span className="text-sm text-[var(--text-muted)]">None detected</span>
                            }
                        </div>
                    </div>

                    <div className="surface-card space-y-2">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Description</h3>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {analysis?.architecture?.description || 'N/A'}
                        </p>
                    </div>

                    {analysis?.entry_points?.length > 0 && (
                        <div className="surface-card space-y-3">
                            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Entry points</h3>
                            <div className="flex flex-wrap gap-2">
                                {analysis.entry_points.map((ep, i) => (
                                    <span key={i} className="badge font-mono text-[var(--accent-text)]">
                                        {ep}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── Diagrams ──────────────────────────────────── */}
            {section === 'diagrams' && (
                <div className="space-y-4">
                    <div className="tab-strip" role="tablist" aria-label="Diagram type">
                        {DIAGRAM_TYPES.map(d => (
                            <button
                                key={d.id}
                                type="button"
                                role="tab"
                                aria-selected={diagram === d.id}
                                onClick={() => setDiagram(d.id)}
                                className="tab-btn"
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>

                    <div className="surface-card min-h-[360px]">
                        {diagrams?.[diagram] ? (
                            <Suspense fallback={<ChunkFallback label="Loading diagram renderer…" />}>
                                <MermaidDiagram code={diagrams[diagram]}/>
                            </Suspense>
                        ) : (
                            <div className="flex flex-col items-center justify-center min-h-[280px] text-center space-y-1">
                                <p className="text-sm font-medium text-[var(--text-secondary)]">
                                    No {diagram.replace('_', ' ')} diagram available
                                </p>
                                <p className="text-xs text-[var(--text-muted)]">
                                    The analysis output did not include this diagram type.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Documentation ─────────────────────────────── */}
            {section === 'docs' && (
                <div className="surface-card space-y-4">
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-subtle)]">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Generated documentation</h3>
                        <button
                            type="button"
                            onClick={() => navigator.clipboard.writeText(documentation || '')}
                            className="btn-secondary min-h-8 py-1 px-2.5 text-xs"
                        >
                            Copy Markdown
                        </button>
                    </div>
                    <Suspense fallback={<ChunkFallback label="Loading documentation renderer…" />}>
                        <MarkdownRenderer content={documentation}/>
                    </Suspense>
                </div>
            )}

            {/* ── Week 1 Onboarding Guide ───────────────────── */}
            {section === 'onboarding' && (() => {
                const guide = analysis?.onboarding_guide
                if (!guide || Object.keys(guide).length === 0) {
                    return (
                        <div className="surface-card flex flex-col items-center justify-center py-16 text-center space-y-1">
                            <p className="text-sm font-medium text-[var(--text-secondary)]">
                                Onboarding guide not available for this analysis.
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">
                                Re-analyze the repository to generate a Week 1 guide.
                            </p>
                        </div>
                    )
                }
                return (
                    <div className="space-y-4">
                        <div className="surface-card space-y-1">
                            <h2 className="text-lg font-bold text-[var(--text-primary)]">Week 1 onboarding guide</h2>
                            <p className="text-sm text-[var(--text-secondary)]">
                                File paths, setup commands, conventions, and known gotchas for new contributors.
                            </p>
                        </div>

                        {guide.quick_start?.length > 0 && (
                            <div className="surface-card space-y-3">
                                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Quick start</h3>
                                <ol className="space-y-2.5">
                                    {guide.quick_start.map((step, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <span className="flex-none w-5 h-5 rounded-[4px] bg-[var(--accent-tint)] border border-[var(--accent-border)] text-[var(--accent-text)] font-mono text-xs font-semibold flex items-center justify-center tabular mt-0.5">
                                                {i + 1}
                                            </span>
                                            <span className="text-sm text-[var(--text-secondary)] leading-relaxed">{step}</span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}

                        {guide.files_to_read_first?.length > 0 && (
                            <div className="surface-card space-y-3">
                                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Read these files first</h3>
                                <div className="divide-y divide-[var(--border-subtle)]">
                                    {[...guide.files_to_read_first]
                                        .sort((a, b) => (a.read_order ?? 99) - (b.read_order ?? 99))
                                        .map((f, i) => (
                                            <div key={i} className="flex items-start gap-3 py-2.5">
                                                <span className="flex-none w-6 h-6 rounded-[4px] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] font-mono text-xs font-semibold flex items-center justify-center tabular mt-0.5">
                                                    {f.read_order ?? i + 1}
                                                </span>
                                                <div className="min-w-0 space-y-0.5">
                                                    <span className="file-path block truncate">/{f.path}</span>
                                                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{f.why}</p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {guide.conventions?.length > 0 && (
                                <div className="surface-card space-y-3">
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">Conventions</h3>
                                    <ul className="space-y-2">
                                        {guide.conventions.map((c, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                                                <span className="text-[var(--accent-text)] flex-none" aria-hidden="true">–</span>
                                                <span>{c}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {guide.gotchas?.length > 0 && (
                                <div className="surface-card space-y-3">
                                    <h3 className="text-sm font-semibold text-[var(--status-warn)]">Gotchas</h3>
                                    <ul className="space-y-2">
                                        {guide.gotchas.map((g, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                                                <span className="text-[var(--status-warn)] flex-none" aria-hidden="true">!</span>
                                                <span>{g}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {guide.tech_debt_vs_design?.length > 0 && (
                            <div className="surface-card space-y-3">
                                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Intentional design vs. tech debt</h3>
                                <div className="divide-y divide-[var(--border-subtle)]">
                                    {guide.tech_debt_vs_design.map((t, i) => (
                                        <div key={i} className="flex items-start gap-3 py-2.5">
                                            <span className={`badge flex-none uppercase tracking-wide ${
                                                t.verdict === 'intentional' ? 'badge-ok' : 'badge-warn'
                                            }`}>
                                                {t.verdict === 'intentional' ? 'design' : 'debt'}
                                            </span>
                                            <div className="space-y-0.5">
                                                <p className="text-sm text-[var(--text-primary)] font-medium">{t.item}</p>
                                                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{t.reason}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {guide.week1_checklist?.length > 0 && (
                            <div className="surface-card space-y-3">
                                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Week 1 checklist</h3>
                                <ul className="space-y-2">
                                    {guide.week1_checklist.map((task, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <span className="flex-none w-4 h-4 rounded-[4px] border border-[var(--border-strong)] mt-0.5" aria-hidden="true"/>
                                            <span className="text-sm text-[var(--text-secondary)] leading-relaxed">{task}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )
            })()}
        </div>
    )
}
