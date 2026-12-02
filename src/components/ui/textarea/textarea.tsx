import type { TextareaHTMLAttributes } from 'react'
import styles from './textarea.module.css'

export function Textarea({ className = '', ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${styles.textarea} ${className}`} {...rest} />
}
