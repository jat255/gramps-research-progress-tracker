const parentSides = [
  {handle: 'father_handle', relation: 'frel'},
  {handle: 'mother_handle', relation: 'mrel'},
]

function parentSlots(person, families) {
  const familyRefs = person.parent_family_list ?? []
  const visible = familyRefs.map(handle => families.get(handle)).filter(Boolean)
  const links = visible.map(family => ({
    family,
    child: family.child_ref_list?.find(ref => ref.ref === person.handle),
  }))
  return parentSides.map(side => {
    const matches = links.filter(({family, child}) =>
      family[side.handle] && child?.[side.relation] === 'Birth'
    )
    const distinct = new Set(matches.map(({family}) => family[side.handle]))
    if (distinct.size > 1) return {state: 'review', reason: 'Conflicting birth-parent links'}
    if (visible.length !== familyRefs.length) return {state: 'unavailable'}
    if (matches.length) {
      const family = matches[0].family
      return {handle: family[side.handle], family}
    }

    const alternate = links.find(({family}) => family[side.handle])
    if (alternate) {
      const relation = alternate.child?.[side.relation]
      return {state: 'review', reason: relation ? `Parent relationship: ${relation}` : 'Parent relationship needs review', family: alternate.family}
    }
    return {state: 'missing', family: visible.length === 1 ? visible[0] : undefined}
  })
}

export function buildPedigree(root, depth, people, families) {
  const rows = [[{key: '', person: root, ancestors: new Set([root.handle])}]]
  for (let generation = 1; generation <= depth; generation++) {
    const row = []
    for (const child of rows[generation - 1]) {
      if (!child.person) continue
      parentSlots(child.person, families).forEach((parent, side) => {
        const key = child.key + side
        const base = {key, child: child.person, family: parent.family}
        if (!parent.handle) {
          row.push({...base, state: parent.state, reason: parent.reason})
          return
        }
        if (child.ancestors.has(parent.handle)) {
          row.push({...base, state: 'review', reason: 'Circular parent link'})
          return
        }
        const person = people.get(parent.handle)
        row.push(person
          ? {...base, person, ancestors: new Set([...child.ancestors, person.handle])}
          : {...base, state: 'unavailable', pendingHandle: parent.handle})
      })
    }
    rows.push(row)
  }
  return rows
}

const score = {missing: 0, recorded: 1, cited: 2}
const bands = ['Vitals missing', 'Needs citation', 'Vitals cited']

export function vitalChecklist(person, families, events, {citations = new Map(), probablyLiving = false} = {}) {
  function check(label, refs, eventType, {preferred, proxies = [], family, unknownReason} = {}) {
    const unique = [...new Set(refs.map(ref => ref.ref).filter(Boolean))]
    const visible = unique.map(handle => events.get(handle)).filter(Boolean)
    const direct = visible.filter(event => event.type === eventType)
    const alternatives = visible.filter(event => proxies.includes(event.type))
    const event = direct.find(candidate => candidate.handle === preferred) ?? direct[0] ?? alternatives[0]
    if (!event) {
      if (visible.length < unique.length) return {label, state: 'unavailable', family}
      if (unknownReason) return {label, state: 'review', reason: unknownReason, family}
      return {label, state: 'missing', family}
    }
    const competing = event.type === eventType ? direct : alternatives
    const claims = new Set(competing.map(record => JSON.stringify([
      record.profile?.date || record.date?.text || '', record.place || '',
    ])))
    return {
      label, event, family,
      state: event.citation_list?.some(handle => citations.get(handle)?.media_list?.length)
        ? 'cited' : 'recorded',
      missingPlace: !event.place && !event.profile?.place_name,
      proxy: event.type !== eventType,
      review: claims.size > 1,
      alternatives: claims.size > 1 ? competing.filter(record => record !== event) : [],
    }
  }

  const personalRefs = (person.event_ref_list ?? []).filter(ref => ref.role === 'Primary' || !ref.role)
  const items = [
    check('Birth', personalRefs, 'Birth', {
      preferred: person.event_ref_list?.[person.birth_ref_index]?.ref,
      proxies: ['Baptism', 'Christening'],
    }),
    check('Death', personalRefs, 'Death', {
      preferred: person.event_ref_list?.[person.death_ref_index]?.ref,
      proxies: ['Burial', 'Cremation'],
      unknownReason: 'No death or burial is visible, and visible records do not establish whether a death record applies.',
    }),
  ]
  if (probablyLiving && items[1].state === 'review') items.pop()
  const familyRefs = [...new Set(person.family_list ?? [])]
  for (const handle of familyRefs) {
    const family = families.get(handle)
    if (!family) {
      items.push({label: 'Marriage', state: 'unavailable'})
      continue
    }
    if (family.father_handle !== person.handle && family.mother_handle !== person.handle) continue
    const item = check('Marriage', family.event_ref_list ?? [], 'Marriage', {family})
    const spouseHandle = family.father_handle === person.handle ? family.mother_handle : family.father_handle
    if (spouseHandle && spouseHandle !== person.handle) item.spouseHandle = spouseHandle
    if (item.state === 'missing' && family.type !== 'Married') {
      item.state = family.type === 'Unmarried' ? 'excluded' : 'review'
      item.reason = family.type === 'Unmarried' ? 'Family recorded as unmarried.' : 'Check the status of this union.'
    }
    items.push(item)
  }
  if (!items.some(item => item.label === 'Marriage')) {
    items.push({label: 'Marriage', state: 'review', reason: 'No marriage or established exclusion is visible.'})
  }
  const applicable = items.filter(item => item.state in score)
  const cited = applicable.filter(item => item.state === 'cited').length
  const needsReview = items.some(item => item.review || item.missingPlace || item.proxy || ['review', 'unavailable'].includes(item.state))
  const band = Math.min(...applicable.map(item => score[item.state]))
  const excluded = items.filter(item => item.state === 'excluded').length
  return {items, cited, applicable: applicable.length, excluded, band: bands[band] ?? 'Needs review', needsReview}
}

export function resolvePersonResearchTasks(entries, person, visibleEvents) {
  return entries.flatMap(entry => {
    const [type, owner, handle] = entry.parts
    if (owner !== person.handle) return []
    const event = type === 'event-task' ? visibleEvents.get(handle) : undefined
    return [{...entry, event, group: event?.type ?? (type === 'event-task' ? 'Event unavailable' : 'General')}]
  })
}
