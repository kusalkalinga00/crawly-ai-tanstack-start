import { NavPrimary } from '@/components/dashboard/nav-primary'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { Link, linkOptions } from '@tanstack/react-router'
import { NavPrimaryProps, NavUserProps } from '@/types'
import { NavUser } from './nav-user'
import { useFirecrawlCredits } from '@/hooks/use-firecrawl-credits'
import { Progress } from '../ui/progress'

const navItems: NavPrimaryProps['items'] = linkOptions([
  {
    title: 'Items',
    to: '/dashboard/items',
    activeOptions: { exact: false },
  },
  {
    title: 'Import',
    to: '/dashboard/import',
    activeOptions: { exact: false },
  },
  {
    title: 'Discover',
    to: '/dashboard/discover',
    activeOptions: { exact: false },
  },
])

export function AppSidebar({ user }: NavUserProps) {
  const { total, remaining, spent, percentSpent, isLoading } =
    useFirecrawlCredits()
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        {/* <TeamSwitcher teams={data.teams} /> */}
        <SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link
                  to="/"
                  className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
                >
                  <div className=" flex items-center justify-center rounded-md">
                    <img
                      src="/crawly-logo.png"
                      alt="Crawly Logo"
                      className="h-12 w-12 bg-accent-foreground dark:bg-[#0a0a0a] rounded-full group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10"
                    />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="font-medium">Crawly AI</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavPrimary items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <div className="px-2 py-2 space-y-2 group-data-[collapsible=icon]:hidden">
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
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
