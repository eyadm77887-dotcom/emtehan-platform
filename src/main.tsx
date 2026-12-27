import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { IntroOverlay } from './components/intro/IntroOverlay'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <IntroOverlay />
      <App />
    </HashRouter>
  </React.StrictMode>,
)
