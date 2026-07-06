import { useState, useEffect } from 'react'
import { getCategories, addCategory, updateCategory, deleteCategory } from '../utils/db'

export default function CategoryManager({ onClose }) {
  const [tab, setTab] = useState('expense')
  const [categories, setCategories] = useState([])
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  useEffect(() => {
    loadCategories()
  }, [tab])

  async function loadCategories() {
    const cats = await getCategories(tab)
    setCategories(cats)
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!newName.trim()) return
    await addCategory(newName.trim(), tab)
    setNewName('')
    loadCategories()
  }

  async function handleEdit(id) {
    if (!editName.trim()) return
    await updateCategory(id, editName.trim())
    setEditingId(null)
    setEditName('')
    loadCategories()
  }

  async function handleDelete(id) {
    if (confirm('¿Eliminar esta categoría? Las transacciones asociadas quedarán sin categoría.')) {
      await deleteCategory(id)
      loadCategories()
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Gestionar categorías</h3>
          <button onClick={onClose} className="btn-close">&times;</button>
        </div>

        <div className="tab-bar">
          <button className={`tab ${tab === 'expense' ? 'active' : ''}`} onClick={() => setTab('expense')}>Gastos</button>
          <button className={`tab ${tab === 'income' ? 'active' : ''}`} onClick={() => setTab('income')}>Ingresos</button>
        </div>

        <form className="add-category-form" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="Nueva categoría"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <button type="submit" className="btn-primary btn-sm">Agregar</button>
        </form>

        <ul className="category-list">
          {categories.map(c => (
            <li key={c.id} className="category-item">
              {editingId === c.id ? (
                <div className="category-edit">
                  <input
                    type="text"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    autoFocus
                  />
                  <button onClick={() => handleEdit(c.id)} className="btn-sm btn-primary">OK</button>
                  <button onClick={() => setEditingId(null)} className="btn-sm btn-secondary">X</button>
                </div>
              ) : (
                <>
                  <span className="category-name">{c.name}</span>
                  <div className="category-actions">
                    <button onClick={() => { setEditingId(c.id); setEditName(c.name) }} className="btn-icon-sm" title="Renombrar">✏️</button>
                    <button onClick={() => handleDelete(c.id)} className="btn-icon-sm" title="Eliminar">🗑️</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
