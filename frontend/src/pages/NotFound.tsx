import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'

export function NotFound({ authenticated = false }: { authenticated?: boolean }) {
  return (
    <main className="not-found" aria-labelledby="not-found-title">
      <p aria-hidden="true">404</p>
      <h1 id="not-found-title">Página não encontrada</h1>
      <span>O endereço acessado não existe ou pode ter sido movido.</span>
      <Button asChild>
        <Link to={authenticated ? '/' : '/'}>
          {authenticated ? 'Voltar ao dashboard' : 'Voltar ao login'}
        </Link>
      </Button>
    </main>
  )
}
