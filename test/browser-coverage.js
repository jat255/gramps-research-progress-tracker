const metrics = ['bytes', 'statements', 'branches', 'functions', 'lines']

export function checkBrowserCoverage(result, expectedFiles) {
  const errors = []
  const check = (label, summary) => {
    for (const name of metrics) {
      const metric = summary?.[name]
      const empty = label !== 'Overall browser' && (name === 'branches' || name === 'functions')
      if (!metric || !Number.isSafeInteger(metric.total) || metric.total < (empty ? 0 : 1)) {
        errors.push(`${label} ${name}: missing coverage data`)
      } else if (metric.covered !== metric.total) {
        errors.push(`${label} ${name}: ${metric.covered}/${metric.total} covered (required 100%)`)
      }
    }
  }
  check('Overall browser', result?.summary)
  const files = new Map((result?.files ?? []).map(file => [file.sourcePath, file]))
  for (const name of expectedFiles) {
    if (!files.has(name)) errors.push(`${name}: missing from browser coverage report`)
    else check(name, files.get(name).summary)
  }
  if (!expectedFiles.length) errors.push('No source files found')
  if (errors.length) throw new Error(`Browser coverage thresholds not met:\n${errors.join('\n')}`)
}
