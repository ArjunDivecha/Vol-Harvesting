import React from 'react'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'

const ConfigEditor = ({ config, onChange }) => {
  const handleChange = (path, value) => {
    const newConfig = { ...config }
    const keys = path.split('.')
    let current = newConfig
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {}
      }
      current = current[keys[i]]
    }
    
    current[keys[keys.length - 1]] = value
    onChange(newConfig)
  }

  return (
    <Card className="h-100">
      <Card.Header className="bg-light">
        <h5 className="mb-0">Backtest Configuration</h5>
      </Card.Header>
      <Card.Body className="overflow-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Strategy</Form.Label>
            <Form.Select
              value={config.strategy?.name || 'evrp_boc_sizing'}
              onChange={(e) => handleChange('strategy.name', e.target.value)}
            >
              <option value="passive">Passive (Static Short Vol)</option>
              <option value="evrp">eVRP (Expected Volatility Risk Premium)</option>
              <option value="evrp_boc">eVRP + BoC (Basis of Curve)</option>
              <option value="evrp_boc_sizing">eVRP + BoC + Sizing (Dynamic)</option>
            </Form.Select>
            <Form.Text className="text-muted">Select the strategy to backtest</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Data Provider</Form.Label>
            <Form.Select
              value={config.data?.provider || 'yfinance'}
              onChange={(e) => handleChange('data.provider', e.target.value)}
            >
              <option value="yfinance">Yahoo Finance (Daily)</option>
              <option value="csv">CSV Files</option>
              <option value="ibkr">IBKR (Live)</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Initial Equity</Form.Label>
            <Form.Control
              type="number"
              value={config.backtest?.initial_equity || 100000}
              onChange={(e) => handleChange('backtest.initial_equity', parseFloat(e.target.value))}
              min={0}
              step={10000}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Start Date</Form.Label>
            <Form.Control
              type="date"
              value={config.backtest?.start_date || '2012-01-01'}
              onChange={(e) => handleChange('backtest.start_date', e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>End Date (Optional)</Form.Label>
            <Form.Control
              type="date"
              value={config.backtest?.end_date || new Date().toISOString().split('T')[0]}
              onChange={(e) => handleChange('backtest.end_date', e.target.value)}
              placeholder="Leave blank for present"
            />
            <Form.Text className="text-muted">Leave blank for latest available date</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Long Vol Instrument</Form.Label>
            <Form.Control
              type="text"
              value={config.instruments?.long_vol?.symbol || 'UVXY'}
              onChange={(e) => handleChange('instruments.long_vol.symbol', e.target.value.toUpperCase())}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Short Vol Instrument</Form.Label>
            <Form.Control
              type="text"
              value={config.instruments?.short_vol?.symbol || 'SVXY'}
              onChange={(e) => handleChange('instruments.short_vol.symbol', e.target.value.toUpperCase())}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Trade Cost (bps)</Form.Label>
            <Form.Control
              type="number"
              value={config.strategy?.trade_cost_bps || 0}
              onChange={(e) => handleChange('strategy.trade_cost_bps', parseFloat(e.target.value))}
              min={0}
              step={0.1}
            />
            <Form.Text className="text-muted">0 = free trading, 5 bps = paper standard</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Max Vol Exposure (%)</Form.Label>
            <Form.Control
              type="number"
              value={(config.strategy?.max_vol_exposure_pct || 0.4) * 100}
              onChange={(e) => handleChange('strategy.max_vol_exposure_pct', parseFloat(e.target.value) / 100)}
              min={0}
              max={100}
              step={5}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Rebalance Threshold (%)</Form.Label>
            <Form.Control
              type="number"
              value={(config.strategy?.rebalance_threshold_pct || 0.02) * 100}
              onChange={(e) => handleChange('strategy.rebalance_threshold_pct', parseFloat(e.target.value) / 100)}
              min={0}
              max={50}
              step={0.5}
            />
            <Form.Text className="text-muted">Trade only if weights drift by this amount</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Size Rule Divisor</Form.Label>
            <Form.Control
              type="number"
              value={config.strategy?.size_rule_divisor || 100}
              onChange={(e) => handleChange('strategy.size_rule_divisor', parseFloat(e.target.value))}
              min={1}
              step={10}
            />
            <Form.Text className="text-muted">For dynamic sizing: position = VIX / this value</Form.Text>
          </Form.Group>

          <Form.Check
            type="checkbox"
            id="halfSizingCheck"
            label="Half sizing in contango when negative eVRP"
            checked={config.strategy?.half_sizing_in_contango_when_neg_evrp || false}
            onChange={(e) => handleChange('strategy.half_sizing_in_contango_when_neg_evrp', e.target.checked)}
            className="mb-3"
          />
        </Form>
      </Card.Body>
    </Card>
  )
}

export default ConfigEditor