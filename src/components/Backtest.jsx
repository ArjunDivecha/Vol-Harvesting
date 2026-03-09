import React, { useState, useEffect } from 'react'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import ConfigEditor from './ConfigEditor'
import MetricsCard from './MetricsCard'
import EquityChart from './EquityChart'
import DailyTable from './DailyTable'
import RecentRuns from './RecentRuns'

import { backtestAPI } from '../api'

const DEFAULT_CONFIG = {
  instruments: {
    long_vol: { symbol: 'UVXY' },
    short_vol: { symbol: 'SVXY' },
  },
  data: {
    provider: 'yfinance',
  },
  strategy: {
    name: 'evrp_boc_sizing',
    rebalance_threshold_pct: 0.02,
    trade_cost_bps: 0,
    term_structure_epsilon: 0,
    max_vol_exposure_pct: 0.4,
    size_rule_divisor: 100,
    half_sizing_in_contango_when_neg_evrp: true,
  },
  backtest: {
    start_date: '2012-01-01',
    end_date: '2020-01-01',
    initial_equity: 100000,
  },
}

const Backtest = () => {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleRunBacktest = async () => {
    try {
      setLoading(true)
      setError(null)
      setResult(null)

      const response = await backtestAPI.runBacktest(config)
      
      if (response.error) {
        setError(response.error)
      } else {
        setResult(response)
      }
    } catch (err) {
      setError(err.message || 'Failed to run backtest')
      console.error('Backtest error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLoadPreset = (preset) => {
    setConfig(preset)
    setResult(null)
    setError(null)
  }

  const handleSelectRun = (runData) => {
    // Load config from selected run
    setConfig(runData.config)
    setResult(runData.result)
    setError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const presets = [
    {
      name: 'Default (eVRP+BoC+Sizing)',
      config: DEFAULT_CONFIG,
    },
    {
      name: 'Short Only (Passive)',
      config: {
        ...DEFAULT_CONFIG,
        strategy: { ...DEFAULT_CONFIG.strategy, name: 'passive' },
      },
    },
    {
      name: 'Long Sample',
      config: {
        ...DEFAULT_CONFIG,
        backtest: { ...DEFAULT_CONFIG.backtest, start_date: '2023-01-01', end_date: '2024-12-31', initial_equity: 50000 },
        strategy: { ...DEFAULT_CONFIG.strategy, name: 'evrp_boc_sizing' },
      },
    },
  ]

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h1 className="mb-2">Volatility Strategy Backtest</h1>
          <p className="text-muted">Configure and run backtests on VIX ETN volatility strategies</p>
        </Col>
      </Row>

      {/* Row 1: Config and Recent Runs */}
      <Row className="mb-4">
        <Col lg={5} xl={4}>
          <ConfigEditor config={config} onChange={setConfig} />
        </Col>
        <Col lg={7} xl={8}>
          <RecentRuns onSelectRun={handleSelectRun} />
        </Col>
      </Row>

      {/* Row 2: Presets and Run Button */}
      <Row className="mb-4">
        <Col>
          <div className="card p-3 bg-light mb-3">
            <div className="d-flex flex-wrap gap-3 align-items-center">
              <span className="fw-bold text-muted">Quick Presets:</span>
              {presets.map((preset, idx) => (
                <Button
                  key={idx}
                  variant="outline-primary"
                  size="sm"
                  onClick={() => handleLoadPreset(preset.config)}
                >
                  {preset.name}
                </Button>
              ))}
              <div className="ms-auto">
                <Button
                  variant="primary"
                  onClick={handleRunBacktest}
                  disabled={loading}
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Running...
                    </>
                  ) : (
                    'Run Backtest'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Error Alert */}
      {error && (
        <Row className="mb-4">
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError(null)}>
              <Alert.Heading>Error</Alert.Heading>
              <p className="mb-0">{error}</p>
            </Alert>
          </Col>
        </Row>
      )}

      {/* Results */}
      {result && !loading && (
        <>
          {/* Metrics Cards */}
          <Row className="mb-4">
            <Col xs={6} sm={4} md={2}>
              <MetricsCard
                label="Final Equity"
                value={result.metrics.final_equity}
                format="currency"
              />
            </Col>
            <Col xs={6} sm={4} md={2}>
              <MetricsCard
                label="CAGR"
                value={result.metrics.cagr}
                format="percent"
              />
            </Col>
            <Col xs={6} sm={4} md={2}>
              <MetricsCard
                label="Sharpe Ratio"
                value={result.metrics.sharpe}
                format="decimal"
              />
            </Col>
            <Col xs={6} sm={4} md={2}>
              <MetricsCard
                label="Sortino Ratio"
                value={result.metrics.sortino}
                format="decimal"
              />
            </Col>
            <Col xs={6} sm={4} md={2}>
              <MetricsCard
                label="Max Drawdown"
                value={result.metrics.max_drawdown}
                format="percent"
                trend={result.metrics.max_drawdown}
              />
            </Col>
            <Col xs={6} sm={4} md={2}>
              <MetricsCard
                label="Annual Vol"
                value={result.metrics.volatility}
                format="percent"
              />
            </Col>
          </Row>

          {/* Equity Chart */}
          <Row className="mb-4">
            <Col>
              <EquityChart
                equityData={result.equity_curve}
                benchmarkData={result.benchmark_curve}
                title="Strategy vs. Benchmark (SPY)"
              />
            </Col>
          </Row>

          {/* Daily Report Table */}
          <Row>
            <Col>
              <DailyTable data={result.daily_report} />
            </Col>
          </Row>
        </>
      )}

      {/* Loading State */}
      {loading && (
        <Row className="mb-4">
          <Col>
            <Alert variant="info" className="d-flex align-items-center">
              <Spinner animation="border" role="status" className="me-3">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <div>
                <Alert.Heading>Running Backtest</Alert.Heading>
                <p className="mb-0">Fetching market data and executing strategy. This may take a moment...</p>
              </div>
            </Alert>
          </Col>
        </Row>
      )}
    </Container>
  )
}

export default Backtest