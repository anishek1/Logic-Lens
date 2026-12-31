export default function Header({ darkMode, onToggleTheme }) {
    return (
        <header className="site-header content-grid">
            <div className="py-3 flex items-center justify-between gap-4">

                {/* Brand */}
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className="flex-none flex items-center justify-center w-8 h-8 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-elevated)]"
                        aria-hidden="true"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
                            <path d="M3 5h12M3 10h7M3 15h4" stroke="currentColor" className="text-[var(--text-primary)]" strokeWidth="1.8" strokeLinecap="round"/>
                            <circle cx="14.5" cy="13.5" r="3" stroke="currentColor" className="text-[var(--accent-text)]" strokeWidth="1.7"/>
                            <path d="M16.8 15.8l1.7 1.7" stroke="currentColor" className="text-[var(--accent-text)]" strokeWidth="1.7" strokeLinecap="round"/>
                        </svg>
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                                LogicLens
                            </span>
                            <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                                Codebase intelligence
                            </span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-none">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        className="btn-icon"
                        title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                        aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                    >
                        {darkMode ? (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m8.66-9h-1M4.34 12h-1m15.07-6.07-.7.7M5.64 18.36l-.7.7m12.73 0-.7-.7M5.64 5.64l-.7-.7M12 8a4 4 0 100 8 4 4 0 000-8z"/>
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
                            </svg>
                        )}
                    </button>

                    <a
                        href="https://github.com/anishek1/Logic-Lens"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-icon"
                        title="View source on GitHub"
                        aria-label="View source on GitHub"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
                        </svg>
                    </a>
                </div>
            </div>
        </header>
    )
}
