import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { setToken, useSave } from '../lib/graphql/client'
import { User, initials } from '../lib/types'
import { Icon, Field, ErrorText } from '../components/ui/common'
import { Button } from '../components/ui/button'
import { Theme } from '../lib/theme'
const schema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome').max(100),
})
export function Profile({
  user,
  theme,
  setTheme,
}: {
  user: User
  theme: Theme
  setTheme: (theme: Theme) => void
}) {
  const [saved, setSaved] = useState(false)
  const form = useForm({
    defaultValues: { name: user.name },
    resolver: zodResolver(schema),
  })
  const save = useSave('profile', () => setSaved(true))
  return (
    <section className="panel authcard profile">
      <header>
        <div className="avatar big">{initials(user.name)}</div>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
      </header>
      <form
        onChange={() => setSaved(false)}
        onSubmit={form.handleSubmit((data) => save.mutate({ data }))}
      >
        <Field
          title="Nome completo"
          error={form.formState.errors.name?.message}
        >
          <span className="input-icon">
            <Icon name="user-round" />
            <input {...form.register('name')} />
          </span>
        </Field>
        <Field title="E-mail" hint="O e-mail não pode ser alterado">
          <span className="input-icon">
            <Icon name="mail" />
            <input disabled value={user.email} />
          </span>
        </Field>
        <ErrorText>{save.error?.message}</ErrorText>
        {saved && <p role="status">Alterações salvas.</p>}
        <Button disabled={save.isPending}>
          {save.isPending ? 'Salvando…' : 'Salvar alterações'}
        </Button>
      </form>
      <section className="theme-settings" aria-labelledby="theme-title">
        <div>
          <h2 id="theme-title">Aparência</h2>
          <p>Use o tema escuro para uma experiência mais confortável à noite.</p>
        </div>
        <button
          className="theme-switch"
          type="button"
          role="switch"
          aria-checked={theme === 'dark'}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <span>{theme === 'dark' ? 'Tema escuro' : 'Tema claro'}</span>
          <span className="theme-switch-control" aria-hidden="true" />
        </button>
      </section>
      <Button variant="outline" onClick={() => setToken()}>
        <Icon name="log-out" />
        Sair da conta
      </Button>
    </section>
  )
}
