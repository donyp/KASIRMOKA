'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children: React.ReactNode
  className?: string
  stickyHeader?: boolean
}

interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode
  hover?: boolean
}

interface TableHeadProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode
}

interface TableCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode
  colSpan?: number
}

export function Table({ children, className, stickyHeader = false, ...props }: TableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        className={cn(
          'w-full caption-bottom text-sm border-collapse',
          stickyHeader ? '' : '',
          className
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ children, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn(
        '[&_th]:border-b [&_th]:bg-gray-50 [&_th]:text-left [&_th]:text-gray-600 [&_th]:uppercase [&_th]:text-xs [&_th]:font-medium [&_th]:px-3 [&_th]:pb-3',
        'border-gray-200',
        props.className
      )}
      {...props}
    >
      {children}
    </thead>
  )
}

export function TableBody({ children, ...props }: TableBodyProps) {
  return <tbody {...props}>{children}</tbody>
}

export function TableRow({ children, hover = true, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        'border-b border-gray-100 transition-colors',
        hover ? 'hover:bg-gray-50' : '',
        props.className
      )}
      {...props}
    >
      {children}
    </tr>
  )
}

export function TableHead({ children, ...props }: TableHeadProps) {
  return (
    <th
      className={cn('px-3 py-3 font-medium text-gray-900 text-sm', props.className)}
      {...props}
    >
      {children}
    </th>
  )
}

export function TableCell({ children, ...props }: TableCellProps) {
  return (
    <td className={cn('px-3 py-3 text-sm text-gray-900', props.className)} {...props}>
      {children}
    </td>
  )
}
