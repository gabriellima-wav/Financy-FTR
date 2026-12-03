import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Routes, Route, NavLink, Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { request, setToken, subscribe, token, useSave } from './lib/graphql/client'
import { workspace } from './lib/graphql/queries/workspace'
import { Data, Category, Transaction, User, initials } from './lib/types'
import { Modal, ErrorText, Icon } from './components/ui/common'
import { Button } from './components/ui/button'
import { Footer } from './components/Footer'
import { Theme, useTheme } from './lib/theme'
const Dashboard = lazy(() => import('./pages/Dashboard').then(({ Dashboard }) => ({ default: Dashboard })))
const Transactions = lazy(() => import('./pages/Transactions').then(({ Transactions }) => ({ default: Transactions })))
const Categories = lazy(() => import('./pages/Categories').then(({ Categories }) => ({ default: Categories })))
const Profile = lazy(() => import('./pages/Profile').then(({ Profile }) => ({ default: Profile })))
const Auth = lazy(() => import('./pages/Auth').then(({ Auth }) => ({ default: Auth })))
const CategoryForm = lazy(() => import('./components/CategoryForm').then(({ CategoryForm }) => ({ default: CategoryForm })))
const TransactionForm = lazy(() => import('./components/TransactionForm').then(({ TransactionForm }) => ({ default: TransactionForm })))
const NotFound = lazy(() => import('./pages/NotFound').then(({ NotFound }) => ({ default: NotFound })))

function RouteLoading() {
  return <main className="empty" role="status">Carregando…</main>
}
type Editor =
  | { kind: 'category'; item?: Category }
  | { kind: 'transaction'; item?: Transaction }
  | { kind: 'deleteCategory' | 'deleteTransaction'; id: string; name: string }
function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', closeMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeMenu)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        className="avatar user-menu-trigger"
        type="button"
        aria-label="Abrir menu do perfil"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        {initials(user.name)}
      </button>
      {open && (
        <div className="user-menu-card" role="menu" aria-label="Menu do perfil">
          <Link
            className="user-menu-details"
            to="/perfil"
            role="menuitem"
            aria-label="Abrir perfil"
            onClick={() => setOpen(false)}
          >
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </Link>
          <Link
            className="user-menu-settings"
            to="/perfil"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <Icon name="settings" size={18} />
            Configurações
          </Link>
          <button
            className="user-menu-logout"
            type="button"
            role="menuitem"
            onClick={() => setToken()}
          >
            <Icon name="log-out" size={18} />
            Sair
          </button>
        </div>
      )}
    </div>
  )
}
function DeleteDialog({
  editor,
  close,
}: {
  editor: Extract<Editor, { id: string }>
  close: () => void
}) {
  const save = useSave(editor.kind, close)
  return (
    <Modal
      size="small"
      title={
        editor.kind === 'deleteCategory'
          ? 'Excluir categoria'
          : 'Excluir transação'
      }
      description={'Deseja excluir “' + editor.name + '”?'}
      close={close}
    >
      <ErrorText>{save.error?.message}</ErrorText>
      <div className="actions">
        <Button variant="outline" onClick={close}>
          Cancelar
        </Button>
        <Button
          variant="danger"
          disabled={save.isPending}
          onClick={() => save.mutate({ id: editor.id })}
        >
          {save.isPending ? 'Excluindo…' : 'Excluir'}
        </Button>
      </div>
    </Modal>
  )
}
function FinanceApp({
  session,
  theme,
  setTheme,
}: {
  session: string
  theme: Theme
  setTheme: (theme: Theme) => void
}) {
  const [editor, setEditor] = useState<Editor | null>(null)
  const close = () => setEditor(null)
  const query = useQuery({
    queryKey: ['workspace', session],
    queryFn: () => request<Data>(workspace),
  })
  if (!query.data)
    return (
      <main className="empty" role="status">
        {query.isError ? (
          <>
            <ErrorText>{query.error.message}</ErrorText>
            <Button onClick={() => query.refetch()}>Tentar novamente</Button>
          </>
        ) : (
          'Carregando suas finanças…'
        )}
      </main>
    )
  const data = query.data
  return (
    <>
      <header className="navbar">
        <div className="nav-inner">
          <Link to="/" aria-label="Financy">
            <img src="/Logo.svg" alt="Financy" width="100" height="24" />
          </Link>
          <nav>
            {[
              ['/', 'Dashboard'],
              ['/transacoes', 'Transações'],
              ['/categorias', 'Categorias'],
            ].map(([path, title]) => (
              <NavLink key={path} end to={path}>
                {title}
              </NavLink>
            ))}
          </nav>
          <UserMenu user={data.me} />
        </div>
      </header>
      <main className="workspace">
        {query.isError && <ErrorText>{query.error.message}</ErrorText>}
        <Suspense fallback={<RouteLoading />}>
          <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                data={data}
                create={() => setEditor({ kind: 'transaction' })}
              />
            }
          />
          <Route
            path="/transacoes"
            element={
              <Transactions
                data={data}
                create={() => setEditor({ kind: 'transaction' })}
                edit={(item) => setEditor({ kind: 'transaction', item })}
                remove={(t) =>
                  setEditor({
                    kind: 'deleteTransaction',
                    id: t.id,
                    name: t.description,
                  })
                }
              />
            }
          />
          <Route
            path="/categorias"
            element={
              <Categories
                data={data}
                create={() => setEditor({ kind: 'category' })}
                edit={(item) => setEditor({ kind: 'category', item })}
                remove={(c) =>
                  setEditor({ kind: 'deleteCategory', id: c.id, name: c.title })
                }
              />
            }
          />
          <Route
            path="/perfil"
            element={<Profile user={data.me} theme={theme} setTheme={setTheme} />}
          />
            <Route path="*" element={<NotFound authenticated />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      {editor?.kind === 'category' && (
        <CategoryForm item={editor.item} close={close} />
      )}
      {editor?.kind === 'transaction' && (
        <TransactionForm
          item={editor.item}
          categories={data.listCategories}
          close={close}
          newCategory={() => setEditor({ kind: 'category' })}
        />
      )}
      {editor && 'id' in editor && (
        <DeleteDialog editor={editor} close={close} />
      )}
    </>
  )
}
export function App() {
  const session = useSyncExternalStore(subscribe, token)
  const cache = useQueryClient()
  const { theme, setTheme } = useTheme()
  useEffect(
    () => () => {
      cache.removeQueries({ queryKey: ['workspace', session] })
    },
    [cache, session],
  )
  return session ? (
    <FinanceApp
      key={session}
      session={session}
      theme={theme}
      setTheme={setTheme}
    />
  ) : (
    <Routes>
      <Route path="/" element={<Auth key="login" />} />
      <Route path="/cadastro" element={<Auth key="register" signup />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
