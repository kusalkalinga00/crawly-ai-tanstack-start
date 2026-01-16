import { Link } from '@tanstack/react-router'
import { Button, buttonVariants } from '../ui/button'
import { ThemeToggle } from './theme-toggle'
import { authClient } from '@/lib/auth-client'
import { toast } from 'sonner'

const Navbar = () => {
  const { data: session, isPending } = authClient.useSession()

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success('Successfully signed out!')
        },
        onError: ({ error }) => {
          toast.error(`Error signing out: ${error.message}`)
        },
      },
    })
  }

  return (
    <nav className="sticky top-0 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 ">
        <div className="flex items-center gap-2 cursor-pointer">
          <img
            src="/crawly-logo.png"
            alt="Crawly Logo"
            className="h-14 w-14 bg-accent-foreground dark:bg-[#0a0a0a] rounded-full"
          />
          <h1 className="text-lg font-semibold">Crawly AI</h1>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isPending ? null : session ? (
            <>
              <Button variant={'secondary'} onClick={handleSignOut}>
                Log Out
              </Button>
              <Link to="/dashboard" className={buttonVariants()}>
                Dashboard
              </Link>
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
