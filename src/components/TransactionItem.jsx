import { formatAmount, formatDate } from '../utils/helpers'

export default function TransactionItem({ transaction, onEdit, onDelete }) {
  const isExpense = transaction.type === 'expense'
  const isRecurringInstance = transaction.recurring_instance === 1

  function getDateLabel() {
    if (isRecurringInstance) {
      return 'Mensual · Recurrente'
    }
    return `${transaction.category_name || 'Sin categoría'} · ${formatDate(transaction.date)}`
  }

  return (
    <div className={`transaction-item ${isExpense ? 'is-expense' : 'is-income'} ${isRecurringInstance ? 'is-recurring-instance' : ''}`}>
      <div className="transaction-left">
        <div className="transaction-category recurring-indicator" style={{ backgroundColor: isExpense ? '#fee2e2' : '#d1fae5' }}>
          {isRecurringInstance ? '🔄' : (isExpense ? '📉' : '📈')}
        </div>
        <div className="transaction-info">
          <span className="transaction-desc">{transaction.description}</span>
          <span className="transaction-meta">
            {getDateLabel()}
            {!isRecurringInstance && transaction.is_recurring && transaction.recurring_until && (
              <> · hasta {transaction.recurring_until}</>
            )}
          </span>
        </div>
      </div>
      <div className="transaction-right">
        <span className={`transaction-amount ${isExpense ? 'expense' : 'income'}`}>
          {isExpense ? '-' : '+'}{formatAmount(transaction.amount)}
        </span>
        <div className="transaction-actions">
          {!isRecurringInstance && (
            <>
              <button onClick={() => onEdit(transaction)} className="btn-icon" title="Editar">✏️</button>
              <button onClick={() => onDelete(transaction.id)} className="btn-icon" title="Eliminar">🗑️</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
