import assert from 'node:assert/strict'
import test from 'node:test'
import {researchActionCases} from './research-action-cases.js'

researchActionCases(test, assert)

test('resolves distinct event identities and keeps unavailable attachments discoverable', async () => {
  const {resolvePersonResearchTasks} = await import('../src/model.js')
  const events = new Map([
    ['death', {handle: 'death', type: 'Death'}],
    ['second', {handle: 'second', type: 'Death'}],
    ['marriage', {handle: 'marriage', type: 'Marriage'}],
  ])
  const entries = [
    ['person-task', 'person', 'a'],
    ['event-task', 'person', 'death', 'a'],
    ['event-task', 'person', 'second', 'b'],
    ['event-task', 'person', 'marriage', 'c'],
    ['event-task', 'person', 'missing', 'd'],
    ['event-task', 'other', 'death', 'e'],
  ].map(parts => ({parts}))
  const resolved = resolvePersonResearchTasks(entries, {handle: 'person'}, events)
  assert.deepEqual(resolved.map(({group, event}) => [group, event?.handle]), [
    ['General', undefined], ['Death', 'death'], ['Death', 'second'],
    ['Marriage', 'marriage'], ['Event unavailable', undefined],
  ])
  assert.deepEqual(resolvePersonResearchTasks(entries, {handle: 'partner'}, events), [])
})
