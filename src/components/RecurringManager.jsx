import { useState, useEffect } from 'react'
import { getRecurringTransactions, updateRecurringUntil, deleteTransaction } from '../utils/db'
import { formatAmount } from '../utils/helpers'

export default function RecurringManager({ onClose, onUpdate }) {
  const [items, setItems] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editUntil, setEditUntil] = useState('')

  useEffect(() => {
    loadItems()
  }, [])

  async function loadItems() {
    const rows = await getRecurringTransactions()
    setItems(rows)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditUntil(item.recurring_until || '')
  }

  async function saveUntil(id) {
    await updateRecurringUntil(id, editUntil || null)
    setEditingId(null)
    loadItems()
    onUpdate()
  }

  async function handleDelete(id) {
    if (confirm('¿Eliminar esta transacción recurrente?')) {
      await deleteTransaction(id)
      loadItems()
      onUpdate()
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Gastos fijos / frecuentes</h3>
          <button onClick={onClose} className="btn-close">&times;</button>
        </div>

        {items.length === 0 ? (
          <p className="empty-state">No tenés gastos fijos marcados</p>
        ) : (
          <ul className="recurring-list">
            {items.map(item => (
              <li key={item.id} className="recurring-item">
                <div className="recurring-info">
                  <span className="recurring-desc">🔄 {item.description}</span>
                  <span className="recurring-meta">
                    {item.category_name || 'Sin categoría'} · {formatAmount(item.amount)}
                  </span>
                </div>

                {editingId === item.id ? (
                  <div className="recurring-edit">
                    <input
                      type="month"
                      value={editUntil}
                      onChange={e => setEditUntil(e.target.value)}
                    />
                    <button onClick={() => saveUntil(item.id)} className="btn-sm btn-primary">OK</button>
                    <button onClick={() => setEditingId(null)} className="btn-sm btn-secondary">X</button>
                  </div>
                ) : (
                  <div className="recurring-actions">
                    <span className="recurring-until">
                      {item.recurring_until ? `Hasta ${item.recurring_until}` : 'Sin fecha fin'}
                    </span>
                    <button onClick={() => startEdit(item)} className="btn-icon-sm" title="Cambiar fecha fin">📅</button>
                    <button onClick={() => handleDelete(item.id)} className="btn-icon-sm" title="Eliminar">🗑️</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
