import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { getExpensesByCategory } from '../utils/db'

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16']

export default function ExpensePieChart({ month, year }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [month, year])

  async function loadData() {
    setLoading(true)
    const rows = await getExpensesByCategory(month, year)
    setData(rows.map(r => ({ name: r.category_name, value: r.total })))
    setLoading(false)
  }

  if (loading) return <div className="chart-loading">Cargando...</div>

  if (data.length === 0) {
    return (
      <div className="chart-empty">
        <p>No hay gastos este mes</p>
      </div>
    )
  }

  return (
    <div className="pie-chart-container">
      <h3>Gastos por categoría</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `$ ${Number(value).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
