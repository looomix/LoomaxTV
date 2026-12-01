import * as React from 'react'
import { cn } from '@/shared/lib/index'

type NavbarProps = React.HTMLAttributes<HTMLElement>

function Navbar({ className, children, ...props }: NavbarProps) {
  return (
    <div className="h-16 w-full px-2 pt-2 md:px-3">
      <nav
        className={cn(
          'surface-panel ring-highlight relative flex h-full items-center justify-between gap-3 rounded-2xl px-3 md:px-4',
          className,
        )}
        {...props}
      >
        {children}
      </nav>
    </div>
  )
}

type NavbarBrandProps = React.HTMLAttributes<HTMLDivElement>

function NavbarBrand({ className, children, ...props }: NavbarBrandProps) {
  return (
    <div className={cn('flex items-center gap-2', className)} {...props}>
      {children}
    </div>
  )
}

interface NavbarContentProps extends React.HTMLAttributes<HTMLDivElement> {
  justify?: 'start' | 'center' | 'end'
}

function NavbarContent({ className, justify = 'start', children, ...props }: NavbarContentProps) {
  const justifyClass = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
  }

  return (
    <div
      className={cn('flex flex-1 items-center gap-4', justifyClass[justify], className)}
      {...props}
    >
      {children}
    </div>
  )
}

export { Navbar, NavbarBrand, NavbarContent }
