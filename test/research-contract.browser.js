import {livingEstimateCases} from "./living-estimate-cases.js"
import {claimReviewCases} from './claim-review-cases.js'
import {researchActionCases} from './research-action-cases.js'
import {exerciseCitationRefresh, exerciseOverviewScrolling, exerciseResearchPanelContract, exerciseTaskPriorityOptions} from './research-panel-cases.js'

export {register} from '../src/plugin.js'

function check(pass, detail) {
  if (!pass) throw new Error(detail)
}

// The shared contracts use structural equality for plain JSON fixtures.
const assert = {
  ok: value => check(value, 'Expected a truthy value'),
  equal: (actual, expected) => check(Object.is(actual, expected), `Expected ${expected}, got ${actual}`),
  notEqual: (actual, expected) => check(!Object.is(actual, expected), `Unexpected value ${actual}`),
  deepEqual: (actual, expected) => assert.equal(JSON.stringify(actual), JSON.stringify(expected)),
  match: (actual, expected) => check(expected.test(actual), `Expected ${expected} in ${actual}`),
  async rejects(promise, pattern) {
    try {
      await promise
    } catch (error) {
      assert.match(error.message, pattern)
      return
    }
    throw new Error(`Expected a rejection matching ${pattern}`)
  },
}

export async function exerciseResearchContracts() {
  const cases = []
  const test = (name, run) => cases.push({name, run})
  test('shows native task priorities and preserves custom values', () => exerciseTaskPriorityOptions(assert))
  test('refreshes citations', () => exerciseCitationRefresh(document.createElement('research-progress-overview'), assert))
  claimReviewCases(test, assert)
  livingEstimateCases(test, assert)
  researchActionCases(test, assert)
  test('research panel interactions', async () => {
    const cleanup = []
    try {
      await exerciseResearchPanelContract(document.createElement('research-progress-overview'), assert, {
        after: callback => cleanup.push(callback),
      })
    } finally {
      for (const callback of cleanup) callback()
    }
  })
  test('reveals an overview selection in the branch pane', () =>
    exerciseOverviewScrolling(document.createElement('research-progress-overview'), assert))
  for (const {name, run} of cases) {
    try {
      await run()
    } catch (error) {
      throw new Error(`Browser contract failed: ${name}`, {cause: error})
    }
  }
}
