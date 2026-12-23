import assert from 'node:assert/strict'
import test from 'node:test'
import {checkBrowserCoverage} from './browser-coverage.js'

const full = {total: 100, covered: 100, pct: 100}
const empty = {total: 0, covered: 0, pct: ''}
const summary = {bytes: full, statements: full, branches: full, functions: full, lines: full}
const sourcePath = 'src/model.js'
const report = (fileSummary = summary) => ({summary, files: [{sourcePath, summary: fileSummary}]})

test('browser coverage requires complete coverage for every metric and file', () => {
  assert.doesNotThrow(() => checkBrowserCoverage(report(), [sourcePath]))
  assert.doesNotThrow(() => checkBrowserCoverage(report({...summary, branches: empty, functions: empty}), [sourcePath]))
  for (const metric of Object.keys(summary)) {
    const rounded = {total: 100000, covered: 99999, pct: 100}
    assert.throws(() => checkBrowserCoverage(report({...summary, [metric]: rounded}), [sourcePath]), new RegExp(`model\\.js ${metric}`))
  }
})

test('browser coverage rejects missing or empty reports and source files', () => {
  assert.throws(() => checkBrowserCoverage(report(), ['src/new.js']), /src\/new\.js: missing/)
  assert.throws(() => checkBrowserCoverage(report({...summary, lines: empty}), [sourcePath]), /src\/model\.js lines: missing/)
  assert.throws(() => checkBrowserCoverage({summary: {...summary, branches: empty}, files: []}, [sourcePath]), /Overall browser branches/)
  assert.throws(() => checkBrowserCoverage(undefined, [sourcePath]), /Overall browser lines/)
  assert.throws(() => checkBrowserCoverage(report(), []), /No source files found/)
})
