import {loadResearch} from '../src/api.js'
import {resolvePersonResearchTasks, vitalChecklist} from '../src/model.js'

export function livingEstimateCases(test, assert) {
  test('uses the host living estimate only to resolve unknown death applicability', async () => {
    const birth = {handle: 'birth', type: 'Birth', profile: {date: '1989-02-17'}}
    const root = {handle: 'root', event_ref_list: [{ref: 'birth'}]}
    for (const result of [{data: {living: true}}, {data: {living: false}}, {error: true}]) {
      const requests = []
      const research = await loadResearch(async path => {
        if (path.startsWith('/api/people/')) return {data: [root]}
        if (path.startsWith('/api/events/')) return {data: [birth]}
        requests.push(path)
        return result
      }, 'I1', 0, {allowLivingEstimate: true})
      const {items} = research.checklists.get('root')
      assert.equal(items.some(item => item.label === 'Death'), result.data?.living !== true)
      assert.deepEqual(requests, ['/api/living/root'])
    }
    for (const date of [{date: {text: '1989'}}, {}]) {
      let queried = false
      await loadResearch(async path => {
        if (path.startsWith('/api/people/')) return {data: [root]}
        if (path.startsWith('/api/events/')) return {data: [{...birth, profile: undefined, ...date}]}
        queried = true
        return {data: {living: true}}
      }, 'I1', 0, {allowLivingEstimate: true})
      assert.equal(queried, Boolean(date.date))
    }
    const death = {handle: 'death', type: 'Death'}
    const checklist = vitalChecklist({...root, event_ref_list: [{ref: 'birth'}, {ref: 'death'}]},
      new Map(), new Map([['birth', birth], ['death', death]]), {probablyLiving: true})
    assert.equal(checklist.items.find(item => item.label === 'Death').event, death)
  })

  test('keeps an unavailable event task under its owner without exposing other tasks', () => {
    const person = {handle: 'owner'}
    const ownerTask = {parts: ['event-task', 'owner', 'absent', 'task']}
    const foreignTask = {parts: ['event-task', 'foreign', 'absent', 'task']}
    const entries = resolvePersonResearchTasks([ownerTask, foreignTask], person, new Map())
    assert.equal(entries.length, 1)
    assert.equal(entries[0].group, 'Event unavailable')
  })
}
