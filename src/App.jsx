import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Backtest from './components/Backtest'
import './App.css'

function App() {
  return (
    <div className="App">
      <Header />
      <div className="container-fluid py-4">
        <Routes>
          <Route path="/" element={<Backtest />} />
          <Route path="/backtest" element={<Backtest />} />
        </Routes>
      </div>
    </div>
  )
}

export default App