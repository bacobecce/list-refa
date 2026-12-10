import type { InputHTMLAttributes } from 'react'
import styles from './input.module.css'

export function Input({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${styles.input} ${className}`} {...rest} />
}
