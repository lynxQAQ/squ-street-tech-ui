import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const typesDir = fileURLToPath(new URL('../dist/types/', import.meta.url))
const files = await readdir(typesDir, { recursive: true })

// Vite extracts component styles into style.css. Their source-relative imports
// in the declarations cannot resolve in a consumer's TypeScript project.
for (const file of files.filter(file => file.endsWith('.d.ts'))) {
  const path = join(typesDir, file)
  const source = await readFile(path, 'utf8')
  const declaration = ts.createSourceFile(file, source, ts.ScriptTarget.Latest)
  const styleImports = declaration.statements.filter(statement =>
    ts.isImportDeclaration(statement)
    && !statement.importClause
    && ts.isStringLiteral(statement.moduleSpecifier)
    && statement.moduleSpecifier.text.endsWith('.css'),
  )
  if (!styleImports.length)
    continue

  let output = source
  for (const statement of styleImports.toReversed())
    output = output.slice(0, statement.getFullStart()) + output.slice(statement.getEnd())

  await writeFile(path, output.trimStart())
}

await writeFile(join(typesDir, 'style.d.ts'), 'export {}\n')
