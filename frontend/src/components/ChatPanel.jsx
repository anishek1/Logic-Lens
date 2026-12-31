import { useState, useRef, useEffect } from 'react'
import MarkdownRenderer from './MarkdownRenderer'

const SUGGESTIONS = [
    'What does this project do?',
    'Explain the main architecture',
    'What are the key entry points?',
    'How can this code be improved?',
]

function UserAvatar() {
    return (
        <div
            className="flex-none w-7 h-7 rounded-[6px] bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-secondary)]"
            aria-hidden="true"
        >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
        </div>
    )
}

function BotAvatar() {
    return (
        <div
            className="flex-none w-7 h-7 rounded-[6px] bg-[var(--accent-tint)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-text)]"
            aria-hidden="true"
        >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
        </div>
    )
}

export default function ChatPanel({ context, jobId, onBackToAnalysis }) {
    const [messages,  setMessages]  = useState([])
    const [input,     setInput]     = useState('')
    const [loading,   setLoading]   = useState(false)
    const [streaming, setStreaming] = useState('')
    const bottomRef  = useRef(null)
    const inputRef   = useRef(null)

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, streaming])

    const send = async (text) => {
        const msg = text.trim()
        if (!msg || loading) return

        setInput('')
        setLoading(true)
        setStreaming('')
        setMessages(p => [...p, { role: 'user', content: msg }])

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/chat/stream`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: msg, history: messages, context: context?.analysis, job_id: jobId }),
            })
            if (!res.ok) {
                const detail = await res.text().catch(() => '')
                throw new Error(`Chat request failed (${res.status}${detail ? ': ' + detail.slice(0, 200) : ''})`)
            }

            const reader  = res.body.getReader()
            const decoder = new TextDecoder()
            let full = ''
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                full += decoder.decode(value, { stream: true })
                setStreaming(full)
            }
            setMessages(p => [...p, { role: 'assistant', content: full }])
            setStreaming('')
        } catch (err) {
            console.error('ChatPanel: send failed', err)
            setMessages(p => [...p, { role: 'assistant', content: `Error: ${err.message || 'Something went wrong. Please try again.'}`, isError: true }])
        } finally {
            setLoading(false)
            inputRef.current?.focus()
        }
    }

    const handleSubmit = (e) => { e.preventDefault(); send(input) }

    /* ── No analysis yet ─────────────────────────────────── */
    if (!context || !jobId) {
        return (
            <section className="surface-card space-y-3 py-12">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">No codebase analyzed yet</h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-md">
                    Analyze a GitHub repository first. Chat searches indexed source files with RAG before answering.
                </p>
                <div className="pt-1">
                    <button type="button" onClick={onBackToAnalysis} className="btn-primary">
                        Go to Analyze
                    </button>
                </div>
            </section>
        )
    }

    /* ── Chat UI ─────────────────────────────────────────── */
    return (
        <section
            className="surface-card flex flex-col p-4 sm:p-6"
            style={{ height: 'calc(100dvh - 14rem)', minHeight: '440px' }}
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-[var(--border-subtle)] flex-none">
                <div className="flex items-center gap-3 min-w-0">
                    <BotAvatar/>
                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Code assistant</h2>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--status-ok)] flex-none" aria-hidden="true"/>
                            <span className="text-xs text-[var(--text-secondary)] truncate">RAG source search active</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-none">
                    {messages.length > 0 && (
                        <button type="button" onClick={() => setMessages([])} className="btn-ghost text-xs">
                            Clear
                        </button>
                    )}
                    <button type="button" onClick={onBackToAnalysis} className="btn-secondary text-xs">
                        Back to analysis
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto overscroll-contain space-y-4 pe-1">

                {/* Empty state */}
                {messages.length === 0 && !streaming && (
                    <div className="py-6 space-y-4 max-w-xl">
                        <div className="space-y-1">
                            <h3 className="text-base font-semibold text-[var(--text-primary)]">
                                Ask anything about the codebase
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)]">
                                Queries retrieve relevant source chunks via vector search and cross-encoder reranking.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {SUGGESTIONS.map((q, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => send(q)}
                                    className="btn-secondary text-xs"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Message list */}
                {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'assistant' && <BotAvatar/>}
                        <div className={`max-w-[85%] sm:max-w-[78%] rounded-[8px] px-4 py-3 text-sm ${
                            msg.role === 'user'
                                ? 'bg-[var(--accent-solid)] text-[var(--accent-fg)]'
                                : msg.isError
                                    ? 'bg-[var(--status-err-bg)] border border-[var(--status-err)] text-[var(--status-err)]'
                                    : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                        }`}>
                            {msg.role === 'assistant' ? (
                                <MarkdownRenderer content={msg.content}/>
                            ) : (
                                <p className="leading-relaxed">{msg.content}</p>
                            )}
                        </div>
                        {msg.role === 'user' && <UserAvatar/>}
                    </div>
                ))}

                {/* Streaming response */}
                {streaming && (
                    <div className="flex gap-3">
                        <BotAvatar/>
                        <div className="max-w-[85%] sm:max-w-[78%] rounded-[8px] px-4 py-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]">
                            <MarkdownRenderer content={streaming}/>
                        </div>
                    </div>
                )}

                {/* Waiting indicator */}
                {loading && !streaming && (
                    <div className="flex gap-3 items-center">
                        <BotAvatar/>
                        <div className="rounded-[8px] px-4 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                            Searching codebase…
                        </div>
                    </div>
                )}

                <div ref={bottomRef}/>
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="pt-3.5 mt-3.5 border-t border-[var(--border-subtle)] flex gap-2 flex-none">
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask about the codebase…"
                    className="field-input flex-1 text-sm"
                    disabled={loading}
                    aria-label="Ask a question about the codebase"
                />
                <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="btn-primary px-4"
                    aria-label="Send message"
                >
                    {loading ? 'Sending…' : 'Send'}
                </button>
            </form>
        </section>
    )
}
