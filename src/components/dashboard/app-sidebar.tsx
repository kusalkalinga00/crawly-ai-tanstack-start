'use client'

import * as React from 'react'
import { BookmarkIcon } from 'lucide-react'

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
import { NavPrimaryProps } from '@/types'
import { NavUser } from './nav-user'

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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        {/* <TeamSwitcher teams={data.teams} /> */}
        <SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link to="/" className="flex items-center gap-3">
                  <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
                    <BookmarkIcon className="" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="font-medium">Tanstack Web App</span>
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
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
