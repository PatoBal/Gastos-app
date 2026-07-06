import { useState, useEffect, useRef } from 'react'
import Header from './components/Header'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import ExpensePieChart from './components/ExpensePieChart'
import CategoryManager from './components/CategoryManager'
import RecurringManager from './components/RecurringManager'
import { getTransactions, deleteTransaction, getMonthlySummary } from './utils/db'
import parseSharedText from './utils/parseSharedText'
import './App.css'

function getCurrentMonthYear() {
  const d = new Date()
  return { month: d.getMonth() + 1, year: d.getFullYear() }
}

export default function App() {
  const [{ month, year }, setMonthYear] = useState(getCurrentMonthYear)
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState({ total_income: 0, total_expense: 0 })
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCategories, setShowCategories] = useState(false)
  const [showRecurring, setShowRecurring] = useState(false)
  const [sharedData, setSharedData] = useState(null)
  const handledShare = useRef(false)

  function handleSharedText(text) {
    if (!text || handledShare.current) return
    let parsed = parseSharedText(text)
    if (!parsed) {
      parsed = { description: text.substring(0, 80), amount: null }
    }
    handledShare.current = true
    setSharedData(parsed)
    setShowForm(true)
  }

  function handleSharedURL(url) {
    if (!url || handledShare.current) return
    const parsed = parseSharedText(url)
    if (parsed) {
      handledShare.current = true
      setSharedData(parsed)
      setShowForm(true)
    }
  }

  useEffect(() => {
    loadData()
  }, [month, year])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const text = params.get('text') || params.get('title') || ''
    const url = params.get('url') || ''
    if (text) {
      handleSharedText(text)
      window.history.replaceState(null, '', '/')
    } else if (url) {
      handleSharedURL(url)
      window.history.replaceState(null, '', '/')
    }
  }, [])

  useEffect(() => {
    if ('launchQueue' in window) {
      window.launchQueue.setConsumer(launchParams => {
        if (!launchParams || handledShare.current) return
        const text = launchParams.text || launchParams.title || ''
        const url = launchParams.url || ''
        if (text) handleSharedText(text)
        else if (url) handleSharedURL(url)
      })
    }
  }, [])

  async function loadData() {
    const [txs, sum] = await Promise.all([
      getTransactions(month, year),
      getMonthlySummary(month, year)
    ])
    setTransactions(txs)
    setSummary(sum)
  }

  function handleMonthChange(newMonth, newYear) {
    setMonthYear({ month: newMonth, year: newYear })
  }

  async function handleDelete(id) {
    if (confirm('¿Eliminar esta transacción?')) {
      await deleteTransaction(id)
      loadData()
    }
  }

  function handleEdit(transaction) {
    setEditing(transaction)
    setShowForm(true)
  }

  function handleFormDone() {
    setEditing(null)
    setShowForm(false)
    setSharedData(null)
    loadData()
  }

  return (
    <div className="app">
      <Header
        month={month}
        year={year}
        onMonthChange={handleMonthChange}
        summary={summary}
      />

      <div className="content">
        {!showForm && (
          <button className="btn-add" onClick={() => { setEditing(null); setShowForm(true) }}>
            + Nueva transacción
          </button>
        )}

        {showForm && (
          <TransactionForm
            editing={editing}
            sharedData={sharedData}
            onDone={handleFormDone}
          />
        )}

        <ExpensePieChart month={month} year={year} />

        <TransactionList
          transactions={transactions}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        <button className="btn-link" onClick={() => setShowCategories(true)}>
          Gestionar categorías
        </button>

        <button className="btn-link" onClick={() => setShowRecurring(true)}>
          Gastos fijos / frecuentes
        </button>
      </div>

      {showCategories && (
        <CategoryManager onClose={() => { setShowCategories(false); loadData() }} />
      )}

      {showRecurring && (
        <RecurringManager onClose={() => setShowRecurring(false)} onUpdate={loadData} />
      )}
    </div>
  )
}
