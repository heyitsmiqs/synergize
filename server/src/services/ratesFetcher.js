import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const dataDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../../data')
const csvPath = resolve(dataDirectory, 'provider-rates.csv')

function parseCsvLine(line) {
  const values = []
  let value = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index]
    if (character === '"' && line[index + 1] === '"' && quoted) {
      value += '"'
      index += 1
    } else if (character === '"') {
      quoted = !quoted
    } else if (character === ',' && !quoted) {
      values.push(value.trim())
      value = ''
    } else {
      value += character
    }
  }
  values.push(value.trim())
  return values
}

export async function fetchRates(provider, fromMonth) {
  let content
  try {
    content = await readFile(csvPath, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }

  const [headerLine, ...lines] = content.split(/\r?\n/).filter(Boolean)
  if (!headerLine) return []
  const headers = parseCsvLine(headerLine)
  const startMonth = fromMonth ? String(fromMonth).slice(0, 7) : ''

  return lines.map(parseCsvLine).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ''])))
    .filter((row) => row.provider?.toLowerCase() === provider.name.toLowerCase() && row.type === provider.type)
    .filter((row) => /^\d{4}-\d{2}$/.test(row.effectiveMonth) && (!startMonth || row.effectiveMonth >= startMonth))
    .filter((row) => Number.isFinite(Number(row.ratePerUnit)) && Number(row.ratePerUnit) >= 0)
    .map((row) => ({
      effectiveMonth: `${row.effectiveMonth}-01`,
      ratePerUnit: Number(row.ratePerUnit),
      sourceNote: row.sourceNote || '',
      source: 'seed',
    }))
}
