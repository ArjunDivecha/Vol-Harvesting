import React from 'react'
import { Navbar, Container } from 'react-bootstrap'

const Header = () => {
  return (
    <Navbar className="navbar-dark bg-primary shadow-sm">
      <Container>
        <Navbar.Brand className="d-flex align-items-center">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="me-2"
          >
            <rect width="32" height="32" rx="6" fill="white" fillOpacity="0.2"/>
            <path d="M8 20L11.5 12L15 18L18.5 10L22 16L24 20" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div>
            <div className="fw-bold">Vol Edge</div>
            <small className="text-white-50" style={{fontSize: '0.7rem'}}>Volatility Strategy Backtest</small>
          </div>
        </Navbar.Brand>
      </Container>
    </Navbar>
  )
}

export default Header