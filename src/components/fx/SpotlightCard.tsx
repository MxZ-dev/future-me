import type { ComponentPropsWithoutRef } from 'react'
import { cx } from '../ui'

/** Plain panel. Kept as one component so every panel on the site changes together. */
export default function SpotlightCard({ className, ...rest }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cx('relative', className)} {...rest} />
}
