import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import ChatWidget from './components/ChatWidget'
import Home from './pages/Home'
import SearchPage from './pages/Search'
import Detail from './pages/Detail'
import Dashboard from './pages/Dashboard'

function AppShell() {
  const { pathname } = useLocation()
  const showChat = pathname !== '/panel'
  const isHome = pathname === '/'

  return (
    <>
      <Navbar transparent={isHome} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/propiedades" element={<SearchPage />} />
        <Route path="/propiedad/:id" element={<Detail />} />
        <Route path="/panel" element={<Dashboard />} />
      </Routes>
      {showChat && <ChatWidget />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
