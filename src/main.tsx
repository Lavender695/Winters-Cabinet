import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './fonts.css'
import './style.css'
import './enhancements.css'
import './art-direction.css'
import './typography.css'
import './life-redesign.css'

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
