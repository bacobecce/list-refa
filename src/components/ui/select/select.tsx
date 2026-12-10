import type { SelectHTMLAttributes } from 'react'
import styles from './select.module.css'

export function Select({ className = '', ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${styles.select} ${className}`} {...rest} />
}
