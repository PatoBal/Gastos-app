import { formatAmount } from '../utils/helpers'

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

export default function Header({ month, year, onMonthChange, summary }) {
  const prev = () => {
    if (month === 1) onMonthChange(12, year - 1)
    else onMonthChange(month - 1, year)
  }
  const next = () => {
    if (month === 12) onMonthChange(1, year + 1)
    else onMonthChange(month + 1, year)
  }

  return (
    <header className="header">
      <div className="month-nav">
        <button onClick={prev} className="btn-nav" aria-label="Mes anterior">&lsaquo;</button>
        <h2>{MONTHS[month - 1]} {year}</h2>
        <button onClick={next} className="btn-nav" aria-label="Mes siguiente">&rsaquo;</button>
      </div>
      <div className="summary">
        <div className="summary-row">
          <span className="summary-label">Ingresos</span>
          <span className="summary-value income">{formatAmount(summary.total_income)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Gastos</span>
          <span className="summary-value expense">{formatAmount(summary.total_expense)}</span>
        </div>
        <div className="summary-row total">
          <span className="summary-label">Balance</span>
          <span className={`summary-value ${summary.total_income - summary.total_expense >= 0 ? 'income' : 'expense'}`}>
            {formatAmount(summary.total_income - summary.total_expense)}
          </span>
        </div>
      </div>
    </header>
  )
}
