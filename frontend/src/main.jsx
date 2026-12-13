import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import './styles/palette-alt.css'
import App from './App.jsx'

// Vurgu paleti denemesi: ?palette=blue (yalnızca sunum/seçim içindir; kalıcı seçim için palette-alt.css'e bakın)
const palette = new URLSearchParams(window.location.search).get('palette')
if (palette) document.documentElement.dataset.palette = palette

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
