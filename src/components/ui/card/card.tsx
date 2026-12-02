import type { HTMLAttributes } from 'react'
import styles from './card.module.css'

type Props = HTMLAttributes<HTMLDivElement> & { elevation?: 'low' | 'high' }

export function Card({ elevation = 'low', className = '', ...rest }: Props) {
  return <div className={`${styles.card} ${styles[elevation]} ${className}`} {...rest} />
}
