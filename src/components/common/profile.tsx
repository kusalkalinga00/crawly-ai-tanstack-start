import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { useFirecrawlCredits } from '@/hooks/use-firecrawl-credits'
import { authClient } from '@/lib/auth-client'
import { getInitials } from '@/lib/utils'
import { useNavigate } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import type { NavUserProps } from '@/types'

const Profile = ({ user }: NavUserProps) => {
  const avatar_image = import.meta.env.VITE_APP_AVATAR_URL
  const avatarImage = avatar_image + user.name

  const { total, remaining, spent, percentSpent, isLoading } =
    useFirecrawlCredits()

  const navigate = useNavigate()

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success('Successfully signed out!')
          navigate({ to: '/' })
        },
        onError: ({ error }) => {
          toast.error(`Error signing out: ${error.message}`)
        },
      },
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 px-2 rounded-full">
          <Avatar size="sm" className="rounded-full">
            <AvatarImage src={avatarImage} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-2 py-2 text-left text-sm">
            <Avatar size="sm" className="rounded-full">
              <AvatarImage src={avatarImage} alt={user.name} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <div className="px-2 py-2 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Firecrawl credits</span>
            <span className="font-medium">
              {isLoading ? '...' : `${spent}/${total}`}
            </span>
          </div>
          <Progress value={isLoading ? 0 : percentSpent} />
          <div className="flex items-center justify-between text-[0.65rem] text-muted-foreground">
            <span>Total: {total}</span>
            <span>Spent: {isLoading ? '...' : spent}</span>
            <span>Left: {isLoading ? '...' : remaining}</span>
          </div>
        </div>

        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleSignOut}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default Profile
