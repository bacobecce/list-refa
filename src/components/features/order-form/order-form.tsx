import { useId, useState } from 'react'
import type { OptionsApi } from '../../../hooks/use-options'
import type { OrderInput } from '../../../types/item'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { Textarea } from '../../ui/textarea'
import { OptionSelect } from '../option-select'
import styles from './order-form.module.css'

type Props = {
  options: { printTypes: OptionsApi; designers: OptionsApi }
  initial?: OrderInput
  // true = semua isian dikunci (mis. sedang menunggu antrian).
  disabled?: boolean
  submitLabel?: string
  savingLabel?: string
  // Kosongkan isian setelah berhasil disimpan (untuk form tambah).
  resetOnSuccess?: boolean
  onSubmit: (order: OrderInput) => Promise<boolean>
  onCancel?: () => void
}

export function OrderForm({
  options,
  initial,
  disabled = false,
  submitLabel = 'Simpan ke daftar',
  savingLabel = 'Menyimpan…',
  resetOnSuccess = false,
  onSubmit,
  onCancel,
}: Props) {
  const paidName = useId()
  const [customer, setCustomer] = useState(initial?.customer ?? '')
  const [printType, setPrintType] = useState(initial?.print_type ?? '')
  // Disimpan sebagai teks selama diketik; item lama (qty 0) dianggap belum diisi.
  const [qty, setQty] = useState(initial?.qty ? String(initial.qty) : '')
  const [designer, setDesigner] = useState(initial?.designer ?? '')
  // null = belum dipilih; pembayaran wajib dipilih sadar, bukan terisi otomatis.
  const [paid, setPaid] = useState<boolean | null>(initial ? initial.paid : null)
  const [opsNo, setOpsNo] = useState(initial?.ops_no ?? '')
  const [refaNo, setRefaNo] = useState(initial?.refa_no ?? '')
  const [saving, setSaving] = useState(false)

  const missing = [
    !customer.trim() && 'nama customer',
    !printType && 'jenis cetakan',
    !(Number.isInteger(Number(qty)) && Number(qty) >= 1) && 'jumlah cetakan',
    !designer && 'nama desainer',
    paid === null && 'pembayaran',
  ].filter(Boolean) as string[]

  const handleSubmit = async () => {
    if (saving || missing.length > 0 || paid === null) return
    setSaving(true)
    const ok = await onSubmit({
      customer: customer.trim(),
      print_type: printType,
      qty: Number(qty),
      designer,
      paid,
      ops_no: opsNo.trim(),
      refa_no: refaNo.trim(),
    })
    if (ok && resetOnSuccess) {
      setCustomer('')
      setPrintType('')
      setQty('')
      setDesigner('')
      setPaid(null)
      setOpsNo('')
      setRefaNo('')
    }
    setSaving(false)
  }

  return (
    <fieldset className={styles.fields} disabled={disabled || saving}>
      <div className={styles.field}>
        <label htmlFor={`${paidName}-customer`} className={styles.label}>Nama customer</label>
        <Textarea
          id={`${paidName}-customer`}
          className={styles.area}
          rows={2}
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="Nama customer"
        />
      </div>

      <div className={styles.printRow}>
        <OptionSelect label="Jenis cetakan" value={printType} onChange={setPrintType} api={options.printTypes} withPrice />
        <div className={styles.field}>
          <label htmlFor={`${paidName}-qty`} className={styles.label}>Jumlah cetakan</label>
          <Input
            id={`${paidName}-qty`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="Lembar"
          />
        </div>
      </div>

      <div className={styles.pair}>
        <OptionSelect label="Nama desainer" value={designer} onChange={setDesigner} api={options.designers} />

        <fieldset className={styles.radios}>
          <legend className={styles.label}>Ket. pembayaran</legend>
          <div className={styles.radioRow}>
            <label className={styles.radio}>
              <input type="radio" name={paidName} checked={paid === true} onChange={() => setPaid(true)} />
              <span className={`${styles.pill} ${styles.yes}`}>✓ Lunas</span>
            </label>
            <label className={styles.radio}>
              <input type="radio" name={paidName} checked={paid === false} onChange={() => setPaid(false)} />
              <span className={`${styles.pill} ${styles.no}`}>✗ Belum</span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className={styles.pair}>
        <div className={styles.field}>
          <label htmlFor={`${paidName}-ops`} className={styles.label}>No. OPS</label>
          <Textarea id={`${paidName}-ops`} className={styles.area} rows={2} value={opsNo} onChange={(e) => setOpsNo(e.target.value)} placeholder="Nomor OPS" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${paidName}-refa`} className={styles.label}>No. REFA</label>
          <Textarea id={`${paidName}-refa`} className={styles.area} rows={2} value={refaNo} onChange={(e) => setRefaNo(e.target.value)} placeholder="Nomor REFA" />
        </div>
      </div>

      <div className={styles.footer}>
        <span className={styles.status}>
          {missing.length === 0 ? 'Siap disimpan' : `Belum diisi: ${missing.join(', ')}`}
        </span>
        <div className={styles.actions}>
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={saving}>Batal</Button>
          )}
          <Button onClick={handleSubmit} disabled={saving || missing.length > 0}>
            {saving ? savingLabel : submitLabel}
          </Button>
        </div>
      </div>
    </fieldset>
  )
}
