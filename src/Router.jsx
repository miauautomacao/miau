import { useEffect, useState } from 'react'
import App from './App.jsx'
import Pedidos from './pages/Pedidos.jsx'

// Rotas por hash (ex.: /#/pedidos), sem dependência extra de roteador.
const rotas = {
  '#/pedidos': Pedidos,
}

export default function Router() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const Pagina = rotas[hash] ?? App
  return <Pagina />
}
