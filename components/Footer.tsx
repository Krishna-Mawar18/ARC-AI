export function Footer() {
  return (
    <footer className="border-t border-border bg-surface px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary">ARC</span>
          <span className="text-sm text-muted">
            — Transform Documents into Knowledge.
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted">
          <a href="#" className="transition-colors hover:text-primary">
            Privacy
          </a>
          <a href="#" className="transition-colors hover:text-primary">
            Terms
          </a>
          <span>&copy; {new Date().getFullYear()} ARC</span>
        </div>
      </div>
    </footer>
  )
}
