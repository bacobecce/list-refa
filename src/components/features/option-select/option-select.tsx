import { useId, useState, type KeyboardEvent } from 'react'
import type { OptionsApi } from '../../../hooks/use-options'
import type { Option } from '../../../types/item'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { Select } from '../../ui/select'
import styles from './option-select.module.css'

type Props = {
  label: string
  value: string
  onChange: (name: string) => void
  api: OptionsApi
  // Tampilkan kolom harga per lembar (untuk jenis cetakan). Harga tidak muncul di daftar pesanan.
  withPrice?: boolean
}

const clean = (text: string) => text.replace(/\s+/g, ' ').trim()

// Harga rupiah bulat, nol atau lebih. Kosong atau tidak valid -> null.
const parsePrice = (text: string): number | null => {
  if (text.trim() === '') return null
  const n = Number(text)
  return Number.isInteger(n) && n >= 0 ? n : null
}

const formatPrice = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  )
}

export function OptionSelect({ label, value, onChange, api, withPrice = false }: Props) {
  const id = useId()
  const [managing, setManaging] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [draftPrice, setDraftPrice] = useState('')
  const [newName, setNewName] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [busy, setBusy] = useState(false)
  const { options, error } = api

  // Pilihan yang sudah terpakai tapi kemudian dihapus dari daftar tetap tampil, agar data lama tidak "hilang".
  const known = value === '' || options.some((o) => o.name === value)

  const handleAdd = async () => {
    const name = clean(newName)
    const price = parsePrice(newPrice)
    if (!name || busy || (withPrice && price === null)) return
    setBusy(true)
    const ok = await api.add(name, withPrice ? (price ?? 0) : undefined)
    setBusy(false)
    if (ok) {
      setNewName('')
      setNewPrice('')
      onChange(name)
    }
  }

  const startEdit = (option: Option) => {
    setEditingId(option.id)
    setDraft(option.name)
    setDraftPrice(String(option.price ?? 0))
  }

  const handleSaveEdit = async (option: Option) => {
    const name = clean(draft)
    const price = parsePrice(draftPrice)
    if (!name || busy || (withPrice && price === null)) return
    if (name === option.name && (!withPrice || price === (option.price ?? 0))) {
      setEditingId(null)
      return
    }
    setBusy(true)
    const ok = await api.edit(option.id, option.name, name, withPrice ? (price ?? 0) : undefined)
    setBusy(false)
    if (ok) {
      if (value === option.name) onChange(name)
      setEditingId(null)
    }
  }

  const handleRemove = async (option: Option) => {
    if (busy) return
    setBusy(true)
    const ok = await api.remove(option.id)
    setBusy(false)
    if (ok && value === option.name) onChange('')
  }

  const onAddKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleAdd()
    }
  }

  const onEditKey = (e: KeyboardEvent<HTMLInputElement>, option: Option) => {
    if (e.key === 'Escape') setEditingId(null)
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSaveEdit(option)
    }
  }

  return (
    <div className={styles.wrap}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <div className={styles.row}>
        <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Pilih…</option>
          {!known && <option value={value}>{value}</option>}
          {options.map((o) => (
            <option key={o.id} value={o.name}>{o.name}</option>
          ))}
        </Select>
        <Button
          variant="ghost"
          className={styles.manage}
          aria-expanded={managing}
          onClick={() => setManaging((open) => !open)}
        >
          {managing ? 'Tutup' : 'Kelola'}
        </Button>
      </div>

      {managing && (
        <div className={styles.panel}>
          {error && <p className={styles.error} role="alert">{error}</p>}

          {options.length === 0 ? (
            <p className={styles.empty}>Belum ada pilihan. Tambahkan di bawah.</p>
          ) : (
            <ul className={styles.list}>
              {options.map((option) => (
                <li key={option.id} className={styles.item}>
                  {editingId === option.id ? (
                    <div className={styles.editRow}>
                      <Input
                        autoFocus
                        aria-label={`Nama baru untuk ${option.name}`}
                        value={draft}
                        maxLength={100}
                        readOnly={busy}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => onEditKey(e, option)}
                      />
                      <div className={styles.editLine}>
                        {withPrice && (
                          <Input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            step={1}
                            aria-label={`Harga per lembar ${option.name}`}
                            placeholder="Harga per lembar"
                            value={draftPrice}
                            readOnly={busy}
                            onChange={(e) => setDraftPrice(e.target.value)}
                            onKeyDown={(e) => onEditKey(e, option)}
                          />
                        )}
                        <Button variant="ghost" className={styles.small} onClick={() => setEditingId(null)} disabled={busy}>
                          Batal
                        </Button>
                        <Button
                          className={styles.small}
                          onClick={() => handleSaveEdit(option)}
                          disabled={busy || !clean(draft) || (withPrice && parsePrice(draftPrice) === null)}
                        >
                          Simpan
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className={styles.info}>
                        <span className={styles.name}>{option.name}</span>
                        {withPrice && <span className={styles.price}>Rp {formatPrice(option.price ?? 0)}</span>}
                      </span>
                      <Button variant="icon" className={styles.editBtn} aria-label={`Ubah ${option.name}`} onClick={() => startEdit(option)} disabled={busy || editingId !== null}>
                        <PencilIcon />
                      </Button>
                      <Button variant="icon" aria-label={`Hapus ${option.name}`} onClick={() => handleRemove(option)} disabled={busy}>
                        ✕
                      </Button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className={styles.add}>
            <Input
              aria-label={`Tambah ${label.toLowerCase()}`}
              placeholder={`Tambah ${label.toLowerCase()} baru`}
              value={newName}
              maxLength={100}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={onAddKey}
            />
            <div className={styles.addLine}>
              {withPrice && (
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  aria-label="Harga per lembar"
                  placeholder="Harga per lembar (Rp)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  onKeyDown={onAddKey}
                />
              )}
              <Button
                className={styles.small}
                onClick={handleAdd}
                disabled={busy || !clean(newName) || (withPrice && parsePrice(newPrice) === null)}
              >
                Tambah
              </Button>
            </div>
          </div>
          <p className={styles.note}>Mengubah nama ikut memperbarui pesanan yang sudah memakainya.{withPrice && ' Harga dipakai untuk rekap harga dan tidak tampil di daftar pesanan.'}</p>
        </div>
      )}
    </div>
  )
}
