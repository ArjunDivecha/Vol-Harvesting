import React, { useMemo, useState } from 'react'
import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import Form from 'react-bootstrap/Form'
import Pagination from 'react-bootstrap/Pagination'

const DailyTable = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1)
  const [showAll, setShowAll] = useState(false)
  const rowsPerPage = 50

  if (!data || data.length === 0) {
    return (
      <Card className="h-100">
        <Card.Header className="bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Daily Report</h5>
        </Card.Header>
        <Card.Body className="d-flex align-items-center justify-content-center" style={{ minHeight: '400px' }}>
          <p className="text-muted">No data available</p>
        </Card.Body>
      </Card>
    )
  }

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [data])

  const paginatedData = useMemo(() => {
    if (showAll) return sortedData
    const start = (currentPage - 1) * rowsPerPage
    return sortedData.slice(start, start + rowsPerPage)
  }, [sortedData, currentPage, showAll])

  const totalPages = Math.ceil(sortedData.length / rowsPerPage)

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const formatCurrency = (value) => {
    return `$${(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const getRegimeBadge = (regime) => {
    if (regime.includes('long_vol')) {
      return <span className="badge bg-warning text-dark">Long Vol</span>
    } else if (regime.includes('short_vol')) {
      return <span className="badge bg-success">Short Vol</span>
    } else {
      return <span className="badge bg-secondary">Cash</span>
    }
  }

  return (
    <Card className="h-100">
      <Card.Header className="bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="mb-0">Daily Report</h5>
        <div className="d-flex align-items-center gap-3">
          <small className="text-muted mb-0">
            {sortedData.length} records
          </small>
          <Form.Check
            type="switch"
            id="showAllSwitch"
            label="Show all"
            checked={showAll}
            onChange={(e) => setShowAll(e.target.checked)}
            className="mb-0"
          />
        </div>
      </Card.Header>
      <Card.Body className="p-0">
        <Table responsive hover className="mb-0">
          <thead className="table-light">
            <tr>
              <th>Date</th>
              <th>Regime</th>
              <th>Position</th>
              <th className="text-end">Daily P&L</th>
              <th className="text-end">Cumulative P&L</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, index) => (
              <tr key={index}>
                <td>{new Date(row.date).toLocaleDateString()}</td>
                <td>{getRegimeBadge(row.regime)}</td>
                <td><small className="text-muted">{row.position}</small></td>
                <td className={`text-end ${row.pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatCurrency(row.pnl)}
                </td>
                <td className="text-end">
                  <span className={row.cumulative_pnl >= 0 ? 'text-success' : 'text-danger'}>
                    {formatCurrency(row.cumulative_pnl)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
      {!showAll && totalPages > 1 && (
        <Card.Footer className="bg-light">
          <Pagination className="mb-0 justify-content-center">
            <Pagination.First onClick={() => handlePageChange(1)} disabled={currentPage === 1} />
            <Pagination.Prev onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} />
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum
              if (totalPages <= 5) {
                pageNum = i + 1
              } else if (currentPage <= 3) {
                pageNum = i + 1
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i
              } else {
                pageNum = currentPage - 2 + i
              }
              
              return (
                <Pagination.Item
                  key={pageNum}
                  active={pageNum === currentPage}
                  onClick={() => handlePageChange(pageNum)}
                >
                  {pageNum}
                </Pagination.Item>
              )
            })}
            
            <Pagination.Next onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} />
            <Pagination.Last onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages} />
          </Pagination>
        </Card.Footer>
      )}
    </Card>
  )
}

export default DailyTable