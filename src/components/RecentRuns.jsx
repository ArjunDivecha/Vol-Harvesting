import React, { useState, useEffect } from 'react'
import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import Alert from 'react-bootstrap/Alert'
import Spinner from 'react-bootstrap/Spinner'
import { backtestAPI } from '../api'
import { useNavigate } from 'react-router-dom'

const RecentRuns = ({ onSelectRun }) => {
  const [runs, setRuns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const fetchRuns = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await backtestAPI.listRuns()
      setRuns(data)
    } catch (err) {
      setError('Failed to fetch recent runs')
      console.error('Error fetching runs:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRuns()
  }, [])

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return 'N/A'
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
  }

  const formatPercent = (value) => {
    if (value === null || value === undefined) return 'N/A'
    return `${(value * 100).toFixed(2)}%`
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <Card className="h-100">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Recent Runs</h5>
        </Card.Header>
        <Card.Body className="d-flex align-items-center justify-content-center" style={{ minHeight: '200px' }}>
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </Card.Body>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="h-100">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Recent Runs</h5>
        </Card.Header>
        <Card.Body>
          <Alert variant="danger">{error}</Alert>
        </Card.Body>
      </Card>
    )
  }

  if (runs.length === 0) {
    return (
      <Card className="h-100">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Recent Runs</h5>
        </Card.Header>
        <Card.Body className="d-flex align-items-center justify-content-center" style={{ minHeight: '200px' }}>
          <p className="text-muted mb-0">No backtest runs yet. Run a backtest to see results here.</p>
        </Card.Body>
      </Card>
    )
  }

  return (
    <Card className="h-100">
      <Card.Header className="bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="mb-0">Recent Runs</h5>
        <button 
          className="btn btn-sm btn-outline-secondary"
          onClick={() => window.location.reload()}
        >
          Refresh
        </button>
      </Card.Header>
      <Card.Body className="p-0">
        <Table responsive hover className="mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light">
            <tr>
              <th>When</th>
              <th>Strategy</th>
              <th>Period</th>
              <th className="text-end">Final Equity</th>
              <th className="text-end">CAGR</th>
              <th className="text-end">Sharpe</th>
              <th className="text-end">Max DD</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr 
                key={run.run_id} 
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectRun && onSelectRun(run)}
                className="table-row-hover"
              >
                <td>
                  <small>{formatDate(run.timestamp)}</small>
                </td>
                <td>
                  <span className="badge bg-primary text-capitalize">{run.strategy.replace('_', ' ')}</span>
                </td>
                <td>
                  <small className="text-muted">{new Date(run.start_date).getFullYear()} - {new Date(run.end_date).getFullYear()}</small>
                </td>
                <td className="text-end">
                  <span className={run.final_equity >= run.final_equity && run.cagr >= 0 ? 'text-success' : 'text-danger'}>
                    {formatCurrency(run.final_equity)}
                  </span>
                </td>
                <td className={`text-end ${run.cagr >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatPercent(run.cagr)}
                </td>
                <td className="text-end">
                  <span className={run.sharpe >= 1 ? 'text-success' : run.sharpe >= 0 ? 'text-warning' : 'text-danger'}>
                    {run.sharpe.toFixed(2)}
                  </span>
                </td>
                <td className="text-end">
                  <span className="text-danger">{formatPercent(Math.abs(run.max_drawdown))}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  )
}

export default RecentRuns