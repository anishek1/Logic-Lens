import { Component, lazy, Suspense, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import hljs from 'highlight.js/lib/core'

import bash from 'highlight.js/lib/languages/bash'
import c from 'highlight.js/lib/languages/c'
import cpp from 'highlight.js/lib/languages/cpp'
import csharp from 'highlight.js/lib/languages/csharp'
import css from 'highlight.js/lib/languages/css'
import diff from 'highlight.js/lib/languages/diff'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import go from 'highlight.js/lib/languages/go'
import ini from 'highlight.js/lib/languages/ini'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import php from 'highlight.js/lib/languages/php'
import plaintext from 'highlight.js/lib/languages/plaintext'
import python from 'highlight.js/lib/languages/python'
import ruby from 'highlight.js/lib/languages/ruby'
import rust from 'highlight.js/lib/languages/rust'
import shell from 'highlight.js/lib/languages/shell'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'

hljs.registerLanguage('bash', bash)
hljs.registerLanguage('c', c)
hljs.registerLanguage('cpp', cpp)
hljs.registerLanguage('csharp', csharp)
hljs.registerLanguage('css', css)
hljs.registerLanguage('diff', diff)
hljs.registerLanguage('dockerfile', dockerfile)
hljs.registerLanguage('go', go)
hljs.registerLanguage('ini', ini)
hljs.registerLanguage('java', java)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('php', php)
hljs.registerLanguage('plaintext', plaintext)
hljs.registerLanguage('python', python)
hljs.registerLanguage('ruby', ruby)
hljs.registerLanguage('rust', rust)
hljs.registerLanguage('shell', shell)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('yaml', yaml)

hljs.registerAliases(['sh', 'zsh'], { languageName: 'bash' })
hljs.registerAliases(['h'], { languageName: 'c' })
hljs.registerAliases(['cc', 'cxx'], { languageName: 'cpp' })
hljs.registerAliases(['cs'], { languageName: 'csharp' })
hljs.registerAliases(['toml'], { languageName: 'ini' })
hljs.registerAliases(['js', 'jsx', 'mjs', 'cjs'], { languageName: 'javascript' })
hljs.registerAliases(['md'], { languageName: 'markdown' })
hljs.registerAliases(['py'], { languageName: 'python' })
hljs.registerAliases(['rb'], { languageName: 'ruby' })
hljs.registerAliases(['rs'], { languageName: 'rust' })
hljs.registerAliases(['text', 'txt'], { languageName: 'plaintext' })
hljs.registerAliases(['ts', 'tsx'], { languageName: 'typescript' })
hljs.registerAliases(['html', 'svg'], { languageName: 'xml' })
hljs.registerAliases(['yml'], { languageName: 'yaml' })

const MermaidDiagram = lazy(() => import('./MermaidDiagram'))

class DiagramErrorBoundary extends Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidUpdate(prevProps) {
        if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
            this.setState({ hasError: false })
        }
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback
        }
        return this.props.children
    }
}

function CopyButton({ text }) {
    const [copied, setCopied] = useState(false)

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 text-xs bg-white/10 hover:bg-white/20 rounded-[6px] text-slate-200 transition-colors"
        >
            {copied ? 'Copied' : 'Copy'}
        </button>
    )
}

function CodeBlock({ language, code }) {
    const highlightedHtml = useMemo(() => {
        if (!language) return null
        const normalized = language.toLowerCase()
        if (!hljs.getLanguage(normalized)) return null
        try {
            return hljs.highlight(code, { language: normalized, ignoreIllegals: true }).value
        } catch {
            return null
        }
    }, [code, language])

    return (
        <div className="relative my-4 rounded-[8px] overflow-hidden border border-[var(--border-default)] bg-[oklch(0.13_0_none)]">
            <div className="flex items-center justify-between px-4 py-2 bg-[oklch(0.18_0_none)] border-b border-white/10">
                <span className="text-xs text-slate-300 font-mono uppercase">
                    {language || 'code'}
                </span>
                <CopyButton text={code} />
            </div>
            <pre className="code-block-pre p-4 overflow-x-auto text-[0.8125rem] leading-relaxed font-mono text-slate-200">
                {highlightedHtml ? (
                    <code
                        className="hljs bg-transparent p-0"
                        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                    />
                ) : (
                    <code className="bg-transparent p-0 text-slate-200">{code}</code>
                )}
            </pre>
        </div>
    )
}

export default function MarkdownRenderer({ content }) {
    if (!content) {
        return <p className="text-[var(--text-muted)]">No content available</p>
    }

    return (
        <div className="prose-content">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => (
                        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-6 pb-2 border-b border-[var(--border-subtle)]">
                            {children}
                        </h1>
                    ),
                    h2: ({ children }) => (
                        <h2 className="text-2xl font-semibold text-[var(--text-primary)] mt-8 mb-4">
                            {children}
                        </h2>
                    ),
                    h3: ({ children }) => (
                        <h3 className="text-xl font-medium text-[var(--text-primary)] mt-6 mb-3">
                            {children}
                        </h3>
                    ),

                    p: ({ children }) => (
                        <p className="text-[var(--text-secondary)] mb-4 leading-relaxed">
                            {children}
                        </p>
                    ),

                    ul: ({ children }) => (
                        <ul className="list-disc list-inside text-[var(--text-secondary)] mb-4 space-y-1">
                            {children}
                        </ul>
                    ),
                    ol: ({ children }) => (
                        <ol className="list-decimal list-inside text-[var(--text-secondary)] mb-4 space-y-1">
                            {children}
                        </ol>
                    ),
                    li: ({ children }) => (
                        <li className="text-[var(--text-secondary)]">{children}</li>
                    ),

                    a: ({ href, children }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--cyan)] hover:opacity-80 underline transition-opacity"
                        >
                            {children}
                        </a>
                    ),

                    pre: ({ children }) => <>{children}</>,

                    code: ({ className, children, ...props }) => {
                        const match = /language-([\w-]+)/.exec(className || '')
                        const raw = String(children ?? '')
                        const isBlock = Boolean(match) || raw.includes('\n')
                        const codeString = raw.replace(/\n$/, '')

                        if (isBlock) {
                            const lang = match?.[1]?.toLowerCase() || ''
                            if (lang === 'mermaid') {
                                const codeFallback = <CodeBlock language="mermaid" code={codeString} />
                                return (
                                    <DiagramErrorBoundary resetKey={codeString} fallback={codeFallback}>
                                        <Suspense fallback={codeFallback}>
                                            <MermaidDiagram
                                                code={codeString}
                                                inline
                                                fallback={codeFallback}
                                            />
                                        </Suspense>
                                    </DiagramErrorBoundary>
                                )
                            }

                            return <CodeBlock language={lang} code={codeString} />
                        }

                        return (
                            <code
                                className="px-1.5 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-[6px] text-[0.8125rem] font-mono"
                                {...props}
                            >
                                {children}
                            </code>
                        )
                    },

                    blockquote: ({ children }) => (
                        <blockquote className="border-s-3 border-[var(--accent-text)] ps-4 py-2 my-4 bg-[var(--bg-elevated)] rounded-e-[6px] text-[var(--text-secondary)]">
                            {children}
                        </blockquote>
                    ),

                    table: ({ children }) => (
                        <div className="overflow-x-auto my-4">
                            <table className="w-full border-collapse border border-[var(--border-default)] rounded-[6px] overflow-hidden">
                                {children}
                            </table>
                        </div>
                    ),
                    thead: ({ children }) => (
                        <thead className="bg-[var(--bg-overlay)]">{children}</thead>
                    ),
                    th: ({ children }) => (
                        <th className="px-4 py-2 text-left text-[var(--text-primary)] font-medium border border-[var(--border-subtle)]">
                            {children}
                        </th>
                    ),
                    td: ({ children }) => (
                        <td className="px-4 py-2 text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                            {children}
                        </td>
                    ),

                    hr: () => <hr className="border-[var(--border-subtle)] my-8" />,

                    strong: ({ children }) => (
                        <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>
                    ),

                    em: ({ children }) => (
                        <em className="italic text-[var(--text-primary)]">{children}</em>
                    ),
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    )
}
