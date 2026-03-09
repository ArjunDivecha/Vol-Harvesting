import React from 'react'
import Card from 'react-bootstrap/Card'

const MetricsCard = ({ label, value, format = 'number', trend = null }) => {
  const formatValue = (val) => {
    if (val === null || val === undefined || isNaN(val)) return 'N/A'
    
    switch (format) {
      case 'percent':
        return `${(val * 100).toFixed(2)}%`
      case 'currency':
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
      case 'dollars':
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      case 'decimal':
        return val.toFixed(3)
      default:
        return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }
  }

  const getValueClass = () => {
    if (trend === null) return ''
    return trend > 0 ? 'positive' : trend < 0 ? 'negative' : ''
  }

  const getValueColor = () => {
    if (format === 'percent') {
      if (value > 0) return '#198754'
      if (value < 0) return '#dc3545'
    }
    return ''
  }

  return (
    <Card className="h-100 metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-value" style={{ color: getValueColor() }}>
        {formatValue(value)}
      </div>
      {trend !== null && (
        <div className={`metric-trend ${getValueClass()}`}>
          {trend > 0 ? '↑' : trend < 0 ? '↓' : ''} {Math.abs(trend * 100).toFixed(2)}%
        </div>
      )}
    </Card>
  )
}

export default MetricsCard