import { useLocation } from 'react-router'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupLabel,
  SidebarHeader,
  useSidebar,
} from '@/shared/components/ui/sidebar'
import { NavLink } from 'react-router'
import { motion } from 'framer-motion'
import { Home, Search, Star, History, Settings } from 'lucide-react'
import { LoomaxLogo } from '@/shared/components/icons'
import { useVersionStore } from '../store'
import { cn } from '@/shared/lib'

interface SideBarProps {
  className?: string
  collapsibleMode?: 'icon' | 'offcanvas'
  hidden?: boolean
  enableScrollAnimation?: boolean
}

export default function SideBar({
  className,
  collapsibleMode = 'icon',
  hidden = false,
  enableScrollAnimation = false,
}: SideBarProps) {
  const location = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  const handleNavLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  // Menu items.
  const items = {
    header: [],
    content: [
      {
        title: '主页',
        url: '/',
        icon: Home,
      },
      {
        title: '搜索中心',
        url: '/search',
        icon: Search,
      },
      {
        title: '收藏夹',
        url: '/favorites',
        icon: Star,
      },
      {
        title: '观看记录',
        url: '/history',
        icon: History,
      },
    ],
    footer: [
      {
        title: '设置',
        url: '/settings',
        icon: Settings,
      },
    ],
  }
  // 获取版本信息
  const { currentVersion } = useVersionStore()
  return (
    <Sidebar
      className={cn(
        enableScrollAnimation
          ? '[&_[data-slot=sidebar-gap]]:transition-[width] [&_[data-slot=sidebar-gap]]:duration-220 [&_[data-slot=sidebar-gap]]:ease-out'
          : '[&_[data-slot=sidebar-gap]]:transition-none',
        '[&_[data-slot=sidebar-container]]:translate-x-0 [&_[data-slot=sidebar-container]]:opacity-100 [&_[data-slot=sidebar-container]]:transform-gpu [&_[data-slot=sidebar-container]]:will-change-[transform,opacity,top]',
        enableScrollAnimation
          ? '[&_[data-slot=sidebar-container]]:transition-[transform,opacity,top] [&_[data-slot=sidebar-container]]:duration-220 [&_[data-slot=sidebar-container]]:ease-out'
          : '[&_[data-slot=sidebar-container]]:transition-none',
        enableScrollAnimation
          ? '[&_[data-slot=sidebar-inner]]:transition-opacity [&_[data-slot=sidebar-inner]]:duration-200'
          : '[&_[data-slot=sidebar-inner]]:transition-none',
        hidden &&
          '[&_[data-slot=sidebar-gap]]:w-0 [&_[data-slot=sidebar-container]]:pointer-events-none [&_[data-slot=sidebar-container]]:-translate-x-full [&_[data-slot=sidebar-container]]:opacity-0 [&_[data-slot=sidebar-inner]]:opacity-0',
        className,
      )}
      variant="floating"
      collapsible={collapsibleMode}
    >
      <SidebarHeader className="px-3 py-3 sm:hidden">
        <NavLink to="/" className="flex items-center gap-2.5 px-1" onClick={handleNavLinkClick}>
          <LoomaxLogo size={30} />
          <span className="text-[15px] font-extrabold tracking-tight">
            Loomax<span className="text-aurora">TV</span>
          </span>
        </NavLink>
      </SidebarHeader>
      <SidebarContent className="gap-1">
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground/70 px-3 text-[10px] font-semibold tracking-[0.22em] uppercase">
            主菜单
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {items.content.map(item => {
                const isActive = location.pathname === item.url
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        onClick={handleNavLinkClick}
                        className={cn(
                          'group relative overflow-visible',
                          isActive && 'text-sidebar-primary-foreground',
                        )}
                        data-mactive={isActive}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sidebar-selected-item"
                            className="from-sidebar-primary to-primary/85 absolute inset-0 rounded-xl bg-gradient-to-r shadow-[var(--elevation-glow)]"
                            transition={{
                              type: 'spring',
                              stiffness: 320,
                              damping: 32,
                            }}
                          >
                            <span className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/25 to-transparent" />
                          </motion.span>
                        )}
                        <item.icon
                          className={cn(
                            'z-1 size-[18px] transition-transform duration-200 group-hover:scale-110',
                            !isActive && 'text-muted-foreground group-hover:text-sidebar-accent-foreground',
                          )}
                        />
                        <span className="z-1">{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          {items.footer.map(item => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild>
                <NavLink to={item.url} onClick={handleNavLinkClick}>
                  <item.icon />
                  <span className="flex w-full items-center justify-between">
                    <span>{item.title}</span>
                    <span className="border-border/60 bg-muted/60 text-muted-foreground rounded-full border px-1.5 py-0.5 text-[10px] font-medium tracking-wide">
                      v{currentVersion}
                    </span>
                  </span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
