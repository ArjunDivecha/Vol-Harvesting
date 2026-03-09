import React, { useState } from 'react'
import Card from 'react-bootstrap/Card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const EquityChart = ({ equityData, benchmarkData = null, title = 'Equity Curve' }) => {
  const [hoveredData, setHoveredData] = useState(null)

  if (!equityData || !equityData.dates || equityData.dates.length === 0) {
    return (
      <Card className="h-100">
        <Card.Header className="bg-light">
          <h5 className="mb-0">{title}</h5>
        </Card.Header>
        <Card.Body className="d-flex align-items-center justify-content-center" style={{ minHeight: '400px' }}>
          <p className="text-muted">No data available</p>
        </Card.Body>
      </Card>
    )
  }

  // Combine equity and benchmark data for the chart
  const chartData = equityData.dates.map((date, index) => ({
    date: new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
    timestamp: new Date(date),
    strategy: equityData.values[index] || 0,
    benchmark: benchmarkData ? (benchmarkData.values[index] || 0) : null,
  }))

  // Downsample for performance if too many data points
  const maxPoints = 500
  const downsampledData = chartData.length > maxPoints 
    ? chartData.filter((_, i) => i % Math.ceil(chartData.length / maxPoints) === 0)
    : chartData

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload) return null

    return (
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '4px',
        padding: '8px 12px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <p style={{ margin: 0, fontWeight: 'bold', marginBottom: '4px' }}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ margin: 0, color: entry.color }}>
            {entry.name}: ${entry.value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
        ))}
      </div>
    )
  }

  return (
    <Card className="h-100">
      <Card.Header className="bg-light">
        <h5 className="mb-0">{title}</h5>
      </Card.Header>
      <Card.Body>
        <div style={{ height: '400px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={downsampledData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 11 }}
                stroke="#6c757d"
              />
              <YAxis 
                tick={{ fontSize: 11 }}
                stroke="#6c757d"
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone"
                dataKey="strategy"
                stroke="#0d6efd"
                strokeWidth={2}
                dot={false}
                name="Strategy"
                activeDot={{ r: 6 }}
              />
              {benchmarkData && (
                <Line
                  type="monotone"
                  dataKey="benchmark"
                  stroke="#6c757d"
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Benchmark (SPY)"
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card.Body>
    </Card>
  )
}

export default EquityChart