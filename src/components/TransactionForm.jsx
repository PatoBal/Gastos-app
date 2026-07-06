import { useState, useEffect } from 'react'
import { getCategories, addTransaction, updateTransaction } from '../utils/db'
import { todayISO } from '../utils/helpers'

export default function TransactionForm({ editing, sharedData, onDone }) {
  const [type, setType] = useState('expense')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(todayISO)
  const [isRecurring, setIsRecurring] = useState(false)
  const [recurringUntil, setRecurringUntil] = useState('')
  const [categories, setCategories] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (sharedData) {
      setDescription(sharedData.description)
      setAmount(String(sharedData.amount))
    }
  }, [sharedData])

  useEffect(() => {
    if (editing) {
      setType(editing.type)
      setDescription(editing.description)
      setAmount(String(editing.amount))
      setCategoryId(editing.category_id || '')
      setDate(editing.date)
      setIsRecurring(!!editing.is_recurring)
      setRecurringUntil(editing.recurring_until || '')
    }
  }, [editing])

  useEffect(() => {
    loadCategories()
  }, [type])

  async function loadCategories() {
    const cats = await getCategories(type)
    setCategories(cats)
    if (!editing && cats.length > 0) setCategoryId(cats[0].id)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!description.trim() || !amount) return
    setSaving(true)

    const data = {
      type,
      description: description.trim(),
      amount: parseFloat(amount),
      category_id: categoryId || null,
      date,
      is_recurring: isRecurring,
      recurring_until: isRecurring && recurringUntil ? recurringUntil : null
    }

    if (editing) {
      await updateTransaction(editing.id, data)
    } else {
      await addTransaction(data)
    }

    setDescription('')
    setAmount('')
    setDate(todayISO)
    setType('expense')
    setIsRecurring(false)
    setRecurringUntil('')
    setSaving(false)
    onDone()
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="type-toggle">
        <button type="button" className={`toggle-btn ${type === 'income' ? 'active income' : ''}`} onClick={() => { setType('income'); setCategoryId('') }}>
          Ingreso
        </button>
        <button type="button" className={`toggle-btn ${type === 'expense' ? 'active expense' : ''}`} onClick={() => { setType('expense'); setCategoryId('') }}>
          Gasto
        </button>
      </div>

      <input
        type="text"
        placeholder="Descripción"
        value={description}
        onChange={e => setDescription(e.target.value)}
        required
      />

      <input
        type="number"
        placeholder="Monto"
        step="0.01"
        min="0.01"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        required
      />

      <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
        <option value="">Sin categoría</option>
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <input
        type="date"
        value={date}
        onChange={e => setDate(e.target.value)}
        required
      />

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={isRecurring}
          onChange={e => setIsRecurring(e.target.checked)}
        />
        <span>Gasto fijo / frecuente</span>
      </label>

      {isRecurring && (
        <input
          type="month"
          value={recurringUntil}
          onChange={e => setRecurringUntil(e.target.value)}
          placeholder="Hasta (mes/año)"
        />
      )}

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Agregar'}
        </button>
        {editing && (
          <button type="button" className="btn-secondary" onClick={onDone}>Cancelar</button>
        )}
      </div>
    </form>
  )
}
