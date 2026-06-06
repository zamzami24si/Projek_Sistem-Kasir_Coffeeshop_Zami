import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx' // Tetap mengimpor App secara default
import { BrowserRouter } from 'react-router-dom'
import './assets/tailwind.css' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)