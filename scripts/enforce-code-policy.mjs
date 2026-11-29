import { readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { extname, join, relative } from 'node:path'

const projectRoot = process.cwd()
const require = createRequire(join(projectRoot, 'package.json'))
const ts = require('typescript')
const targets = process.argv.slice(2)
const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.svg'])
const emojiPattern = /\p{Extended_Pictographic}|\p{Emoji_Presentation}/u
const violations = []

if (targets.length === 0) {
  console.error('Informe ao menos um diretório para validar.')
  process.exit(1)
}

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(path)))
    } else if (sourceExtensions.has(extname(entry.name))) {
      files.push(path)
    }
  }

  return files
}

function position(sourceFile, offset) {
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(offset)
  return `${relative(projectRoot, sourceFile.fileName)}:${line + 1}:${character + 1}`
}

function findAnyTypes(sourceFile) {
  function visit(node) {
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      violations.push(`${position(sourceFile, node.getStart(sourceFile))} — não use o tipo \`any\`.`)
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
}

function findEmojis(file, content) {
  for (const match of content.matchAll(new RegExp(emojiPattern, 'gu'))) {
    const before = content.slice(0, match.index)
    const line = before.split('\n').length
    const column = before.length - before.lastIndexOf('\n')
    violations.push(`${relative(projectRoot, file)}:${line}:${column} — não use emojis no código, comentários ou interface.`)
  }
}

const files = (await Promise.all(targets.map(collectFiles))).flat()
for (const file of files) {
  const content = await readFile(file, 'utf8')
  findEmojis(file, content)

  if (['.ts', '.tsx'].includes(extname(file))) {
    findAnyTypes(ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true))
  }
}

if (violations.length > 0) {
  console.error('Política de código violada:\n' + violations.join('\n'))
  process.exit(1)
}

console.log('Política de código aprovada: sem `any` e sem emojis.')
