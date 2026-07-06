import TransactionItem from './TransactionItem'

export default function TransactionList({ transactions, onEdit, onDelete }) {
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <p>No hay transacciones este mes</p>
      </div>
    )
  }

  return (
    <div className="transaction-list">
      {transactions.map(t => (
        <TransactionItem
          key={t.id}
          transaction={t}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
