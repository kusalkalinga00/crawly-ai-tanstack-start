import { Link } from '@tanstack/react-router'
import { buttonVariants } from '../ui/button'
import { ThemeToggle } from './theme-toggle'
import { authClient } from '@/lib/auth-client'
import Profile from './profile'

const Navbar = () => {
  const { data: session, isPending } = authClient.useSession()

  return (
    <nav className="sticky top-0 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 ">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/crawly-logo.png"
            alt="Crawly Logo"
            className="h-14 w-14 bg-accent-foreground dark:bg-[#0a0a0a] rounded-full"
          />
          <h1 className="text-lg font-semibold">Crawly AI</h1>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isPending ? null : session ? (
            <>
              <Link to="/dashboard" className={buttonVariants()}>
                Dashboard
              </Link>
              <Profile user={session.user} />
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={buttonVariants({ variant: 'secondary' })}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={buttonVariants({ variant: 'default' })}
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
