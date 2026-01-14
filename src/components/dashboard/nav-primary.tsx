'use client'

import type { LucideIcon } from 'lucide-react'
import { BookmarkIcon, Compass, DownloadIcon } from 'lucide-react'

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Link } from '@tanstack/react-router'
import { NavPrimaryProps } from '@/types'

function getNavIcon(title: string): LucideIcon {
  switch (title) {
    case 'Items':
      return BookmarkIcon
    case 'Import':
      return DownloadIcon
    case 'Discover':
      return Compass
    default:
      return BookmarkIcon
  }
}

export function NavPrimary({ items }: NavPrimaryProps) {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item, index) => {
            return (
              <SidebarMenuItem key={index}>
                <SidebarMenuButton asChild size={'sm'}>
                  <Link
                    to={item.to}
                    className="flex w-full items-center"
                    activeOptions={item.activeOptions}
                    activeProps={{
                      'data-active': true,
                    }}
                  >
                    {(() => {
                      const Icon = getNavIcon(item.title)
                      return <Icon className="mr-2 h-4 w-4" />
                    })()}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
