import {appendFile, readFile} from 'node:fs/promises'

async function readReport(path) {
  try {
    return await readFile(path, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return ''
  }
}

function percent(value) {
  return Number.isFinite(value) ? `${value.toFixed(2)}%` : '—'
}

function outcome(value) {
  if (value === 'success') return 'Passed'
  if (value === 'failure') return 'Failed'
  return 'Skipped'
}

const [nodeReport, browserReport] = await Promise.all([
  readReport('coverage/node.txt'),
  readReport('coverage/browser/coverage-report.json'),
])
const totals = nodeReport.match(/^[^\n|]*\ball files\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|/m)
const [lines, branches, functions] = totals?.slice(1).map(Number) ?? []
const browser = browserReport ? JSON.parse(browserReport).summary : {}
const formatBrowserMetric = name => percent(browser[name]?.pct)
const runUrl = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
const reportUrl = process.env.BROWSER_REPORT_URL
const markdown = [
  '## Coverage report',
  '',
  '| Suite | Gate | Lines | Branches | Functions | Statements | Bytes |',
  '| --- | --- | ---: | ---: | ---: | ---: | ---: |',
  `| Node | ${outcome(process.env.NODE_COVERAGE_OUTCOME)} | ${percent(lines)} | ${percent(branches)} | ${percent(functions)} | — | — |`,
  `| Chromium | ${outcome(process.env.BROWSER_COVERAGE_OUTCOME)} | ${['lines', 'branches', 'functions', 'statements', 'bytes'].map(formatBrowserMetric).join(' | ')} |`,
  '',
  `Tested commit \`${process.env.GITHUB_SHA.slice(0, 12)}\` · [Workflow run](${runUrl})${reportUrl ? ` · [Download Chromium HTML report](${reportUrl})` : ''}`,
  '',
].join('\n')

await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown)
await appendFile(process.env.GITHUB_OUTPUT, `markdown<<COVERAGE_REPORT\n${markdown}\nCOVERAGE_REPORT\n`)
