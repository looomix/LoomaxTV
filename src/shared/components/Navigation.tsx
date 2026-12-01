import { Navbar, NavbarBrand, NavbarContent } from '@/shared/components/ui/navbar'
import { LoomaxLogo } from '@/shared/components/icons'
import { SidebarTrigger } from '@/shared/components/ui/sidebar'
import { NavLink, useLocation } from 'react-router'
import { useState } from 'react'
import { Moon, Sun, Laptop } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { Button } from '@/shared/components/ui/button'
import { ThemeToggle, useThemeState } from './theme'
import SearchBox from './SearchBox'
import { cn } from '@/shared/lib'

interface NavigationProps {
  hidden?: boolean
  enableScrollAnimation?: boolean
}

export default function Navigation({ hidden = false, enableScrollAnimation = false }: NavigationProps) {
  const { mode } = useThemeState()
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const location = useLocation()

  // 在搜索页面隐藏导航栏搜索框
  const isSearchPage = location.pathname === '/search'

  return (
    <div
      className={cn(
        'sticky top-0 z-50 w-full overflow-hidden',
        enableScrollAnimation
          ? 'transition-[height] duration-220 ease-out motion-reduce:transition-none'
          : 'transition-none',
      )}
      style={{ height: hidden ? '0rem' : '4rem' }}
    >
      <div
        className={cn(
          'flex w-full justify-center',
          enableScrollAnimation
            ? 'transform-gpu will-change-[transform,opacity] transition-[opacity,transform] duration-220 ease-out motion-reduce:transition-none'
            : 'transition-none',
          hidden ? 'pointer-events-none -translate-y-2 opacity-0' : 'translate-y-0 opacity-100',
        )}
      >
        <Navbar
          className={cn(
            enableScrollAnimation && 'transition-[backdrop-filter,box-shadow] duration-200',
            enableScrollAnimation && hidden && 'backdrop-blur-none shadow-none',
          )}
        >
          {/* Logo 和侧边栏触发器 - 移动端搜索模式下隐藏 */}
          <NavbarBrand
            className={cn(
              '!flex-none',
              enableScrollAnimation
                ? 'transition-[opacity,transform] duration-220 ease-out'
                : 'transition-none',
              isMobileSearchOpen
                ? 'pointer-events-none -translate-x-4 opacity-0 sm:pointer-events-auto sm:translate-x-0 sm:opacity-100'
                : '',
            )}
          >
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <NavLink to="/" className="group flex items-center gap-2.5">
              <span className="relative inline-flex shrink-0">
                <span className="bg-primary/35 absolute inset-0 rounded-[13px] opacity-70 blur-md transition-opacity duration-300 group-hover:opacity-100" />
                <LoomaxLogo size={34} className="relative drop-shadow-sm" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-foreground text-[17px] font-extrabold tracking-tight">
                  Loomax<span className="text-aurora">TV</span>
                </span>
                <span className="text-muted-foreground/80 mt-1 text-[9px] font-medium tracking-[0.32em] uppercase">
                  Streaming
                </span>
              </span>
            </NavLink>
          </NavbarBrand>

          <NavbarContent justify="center" className="gap-2">
            <div className="flex-1" />

            {/* 搜索框组件 - 搜索页面时隐藏 */}
            <AnimatePresence mode="wait">
              {!isSearchPage && (
                <motion.div
                  key="navbar-search"
                  layoutId="main-search-box"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="flex w-full flex-auto items-center justify-center px-1 sm:px-4"
                >
                  <SearchBox onMobileSearchChange={setIsMobileSearchOpen} />
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className={cn(
                'flex flex-1 items-center justify-end gap-2',
                enableScrollAnimation
                  ? 'transition-[opacity,transform] duration-220 ease-out'
                  : 'transition-none',
                isMobileSearchOpen
                  ? 'pointer-events-none translate-x-4 opacity-0 sm:pointer-events-auto sm:translate-x-0 sm:opacity-100'
                  : '',
              )}
            >
              <span className="bg-border/70 hidden h-6 w-px sm:block" />
              <ThemeToggle>
                <Button
                  size="icon"
                  variant="ghost"
                  className="border-border/60 bg-background/50 text-muted-foreground hover:bg-accent hover:text-foreground size-8 rounded-full border shadow-xs transition-colors"
                >
                  {mode === 'dark' && <Moon className="size-4" />}
                  {mode === 'light' && <Sun className="size-4" />}
                  {mode === 'system' && <Laptop className="size-4" />}
                </Button>
              </ThemeToggle>
            </div>
          </NavbarContent>
        </Navbar>
      </div>
    </div>
  )
}
