import { useEffect, useMemo, useState } from 'react'
import { renderMermaidSVG } from 'beautiful-mermaid'

const DARK_THEME = {
    bg: '#1c1c1c',
    fg: '#f2f2f2',
    accent: '#60a5fa',
    line: '#8c8c8c',
    muted: '#c7c7c7',
    surface: '#262626',
    border: '#525252',
    transparent: true,
}

const LIGHT_THEME = {
    bg: '#f5f5f5',
    fg: '#171717',
    accent: '#2563eb',
    line: '#525252',
    muted: '#404040',
    surface: '#ffffff',
    border: '#a3a3a3',
    transparent: true,
}

function sanitizeMermaid(code) {
    if (!code || typeof code !== 'string') return ''
    let c = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    c = c.replace(/^```(?:mermaid)?\s*\n?/, '').replace(/\n?```\s*$/, '')
    c = c.replace(/\*\*([^*\n]+)\*\*/g, '$1')
    c = c.replace(/\*([^*\n]+)\*/g, '$1')
    c = c.replace(/%%[^\n]*/g, '')
    c = c.replace(/^[ \t]*(?:style|classDef|linkStyle)[ \t]+[^\n]*$/gm, '')
    if (/^\s*(?:flowchart|graph)\b/i.test(c)) {
        c = c.replace(/^[ \t]*class[ \t]+[^\n]*$/gm, '')
    }
    c = c.replace(/:::[A-Za-z0-9_-]+/g, '')
    c = c.replace(/\n{3,}/g, '\n\n')
    return c.trim()
}

function useIsLightTheme() {
    const [isLight, setIsLight] = useState(() =>
        typeof document !== 'undefined' && document.documentElement.classList.contains('light')
    )

    useEffect(() => {
        if (typeof MutationObserver === 'undefined') return undefined
        const root = document.documentElement
        const observer = new MutationObserver(() => {
            setIsLight(root.classList.contains('light'))
        })
        observer.observe(root, { attributes: true, attributeFilter: ['class'] })
        return () => observer.disconnect()
    }, [])

    return isLight
}

export default function MermaidDiagram({ code, fallback = null, inline = false }) {
    const [rawForCode, setRawForCode] = useState(null)
    const [copied, setCopied]         = useState(false)
    const isLight                     = useIsLightTheme()
    const showRaw                     = rawForCode === code

    const { svg, error } = useMemo(() => {
        const clean = sanitizeMermaid(code)
        if (!clean) return { svg: '', error: true }
        try {
            const rendered = renderMermaidSVG(clean, isLight ? LIGHT_THEME : DARK_THEME)
            return { svg: rendered, error: !rendered }
        } catch {
            return { svg: '', error: true }
        }
    }, [code, isLight])

    const handleCopy = () => {
        navigator.clipboard.writeText(code || '')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    if (error) {
        if (fallback !== null) return fallback

        return (
            <div className="space-y-3">
                <div className="notice-warn text-sm" role="status">
                    <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 flex-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.73 3z"/>
                        </svg>
                        <span>Diagram syntax error — the LLM generated invalid Mermaid code.</span>
                    </div>
                    <div className="flex items-center gap-2 flex-none">
                        <button type="button" onClick={() => setRawForCode(showRaw ? null : code)} className="btn-secondary min-h-7 py-1 px-2.5 text-xs">
                            {showRaw ? 'Hide' : 'Show'} raw
                        </button>
                        <button type="button" onClick={handleCopy} className="btn-secondary min-h-7 py-1 px-2.5 text-xs">
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                    </div>
                </div>
                {showRaw && (
                    <pre className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-[8px] p-4 overflow-x-auto leading-relaxed">
                        {code}
                    </pre>
                )}
            </div>
        )
    }

    return (
        <div
            className={`mermaid-diagram rounded-[8px] p-4 overflow-x-auto [&>svg]:mx-auto [&>svg]:block ${
                inline
                    ? 'my-4 bg-[var(--bg-surface)] border border-[var(--border-default)]'
                    : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] min-h-[200px]'
            }`}
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    )
}
