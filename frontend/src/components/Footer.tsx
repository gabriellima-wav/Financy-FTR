import { useEffect, useState } from 'react'
import { ErrorText, Modal } from './ui/common'

type ChangelogSection = { title: string; entries: string[] }

const version = '1.0.0'

const parseChangelog = (markdown: string) => {
  const sections: ChangelogSection[] = []
  let section: ChangelogSection | undefined

  for (const line of markdown.split('\n')) {
    if (line.startsWith('### ')) {
      section = { title: line.slice(4), entries: [] }
      sections.push(section)
    } else if (line.startsWith('- ') && section) {
      section.entries.push(line.slice(2))
    }
  }

  return sections
}

export function Footer() {
  const [open, setOpen] = useState(false)
  const [sections, setSections] = useState<ChangelogSection[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || sections.length) return

    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}CHANGELOG.md`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar o changelog.')
        return response.text()
      })
      .then((markdown) => setSections(parseChangelog(markdown)))
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return
        setError('Não foi possível carregar o changelog.')
      })

    return () => controller.abort()
  }, [open, sections.length])

  return (
    <>
      <footer className="app-footer">
        <span>Copyright {new Date().getFullYear()} Financy</span>
        <span>Organize sua vida financeira com clareza.</span>
        <button className="changelog-trigger" type="button" onClick={() => setOpen(true)}>
          Versão {version}
        </button>
      </footer>
      {open && (
        <Modal
          size="large"
          title={`Changelog — versão ${version}`}
          close={() => setOpen(false)}
        >
          <div className="changelog-content">
            <ErrorText>{error}</ErrorText>
            {!error && !sections.length && <p role="status">Carregando alterações…</p>}
            {sections.map((section) => (
              <section key={section.title} className="changelog-section">
                <h3>{section.title}</h3>
                <ul>
                  {section.entries.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}
