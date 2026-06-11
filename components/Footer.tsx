export function Footer() {
  return (
    <footer className="border-t border-border bg-surface px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <span className="text-lg font-bold text-primary">ARC</span>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
              Transform Documents into Knowledge. AI-powered document intelligence and research platform.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Product</h4>
            <ul className="space-y-2">
              <li><a href="#features" className="text-sm text-muted transition-colors hover:text-primary">Features</a></li>
              <li><a href="#how-it-works" className="text-sm text-muted transition-colors hover:text-primary">How it Works</a></li>
              <li><a href="/signin" className="text-sm text-muted transition-colors hover:text-primary">Sign In</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-muted transition-colors hover:text-primary">Privacy Policy</a></li>
              <li><a href="#" className="text-sm text-muted transition-colors hover:text-primary">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted">
          &copy; {new Date().getFullYear()} ARC. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
