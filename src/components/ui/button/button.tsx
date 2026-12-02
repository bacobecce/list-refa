import type { ButtonHTMLAttributes } from 'react'
import styles from './button.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger' | 'icon'
}

export function Button({ variant = 'primary', className = '', ...rest }: Props) {
  return <button className={`${styles.button} ${styles[variant]} ${className}`} {...rest} />
}
