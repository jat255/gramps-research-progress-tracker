import {LitElement, html, nothing} from 'lit'
import {repeat} from 'lit/directives/repeat.js'
import {
  mdiAccount, mdiAccountMultiple, mdiCheck, mdiExclamation, mdiHelp, mdiAlertCircleOutline, mdiBookmark, mdiCalendar, mdiChevronRight, mdiFileDocumentEditOutline, mdiFormatListChecks,
  mdiCheckCircleOutline, mdiClipboardSearchOutline, mdiCloseCircleOutline, mdiHelpCircleOutline, mdiImageOffOutline, mdiMagnify, mdiMinusCircleOutline, mdiRefresh, mdiTextBoxOutline,
} from '@mdi/js'
import {claimReviewTarget, describeReviewChanges, isResearchDone, loadAttachedClaimReview, loadClaimReview, loadEvidence, loadResearchTasks, loadResearch, loadResearchAction, loadReviewNotes, loadSpouses, researchActionTarget, saveClaimReview, saveResearchAction, setResearchDone} from './api.js'
import {summarizeGeneration} from './overview.js'
import {resolvePersonResearchTasks} from './model.js'
import {taskControl} from './task-controls.js'
import {styles} from './styles.js'

const viewTitle = 'Research Tracker'
const viewTag = 'research-progress-overview'
const viewPath = '/plugin/research-progress/overview'
const defaultDepth = 5
const depths = Array.from({length: 15}, (_, index) => index + 1)
const detailedDepth = 7
const membersPerPage = 8
const beyondKnown = 'Beyond known parents'
const unassessed = 'Vitals unassessed'
const gapNames = {missing: 'Parent not recorded', unavailable: 'Details unavailable', review: 'Parent link needs review'}
const itemStates = {
  missing: {label: 'Missing', icon: mdiCloseCircleOutline},
  recorded: {label: 'Needs citation', icon: mdiTextBoxOutline},
  cited: {label: 'Citation with media', icon: mdiCheckCircleOutline},
  unavailable: {label: 'Details unavailable', icon: mdiHelpCircleOutline},
  review: {label: 'Needs review', icon: mdiAlertCircleOutline},
  excluded: {label: 'Does not apply', icon: mdiMinusCircleOutline},
}
const bandSymbols = {
  'Done': '✓', 'Vitals missing': '', 'Needs citation': '', 'Vitals cited': '',
  'Needs review': '!', 'Unresolved parent': '?',
}
const recordIcons = {person: mdiAccount, family: mdiAccountMultiple, event: mdiCalendar, citation: mdiBookmark, task: mdiFormatListChecks}

const addTaskIcon = html`<svg class="add-task-icon" aria-hidden="true" viewBox="0 0 24 24"
  fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <path d="m3 6 2 2 3-4m-5 11 2 2 3-4m3-7h9m-9 9h3m4 3h5m-2.5-2.5v5"></path>
</svg>`

const shortcutSaves = new WeakSet()

function saveFormOnShortcut(event) {
  if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey) ||
      event.altKey || event.shiftKey || event.isComposing) return
  event.preventDefault()
  const form = event.currentTarget
  const save = form.querySelector('button[type="submit"]')
  if (event.repeat || !save || save.disabled) return
  shortcutSaves.add(form)
  try {
    form.requestSubmit(save)
  } finally {
    shortcutSaves.delete(form)
  }
}
const reviewOutcomes = {
  verified: {label: 'Verified', icon: mdiCheck},
  contradicted: {label: 'Contradicted', icon: mdiExclamation},
  uncertain: {label: 'Uncertain', icon: mdiHelp},
}
const citationOutcomes = {verified: 'Supports', contradicted: 'Contradicts', uncertain: 'Inconclusive'}
const citationReviewKey = (event, family, handle) => JSON.stringify([family?.handle, event.handle, handle])

function personSurname(person) {
  const surnames = (person.primary_name?.surname_list ?? [])
    .map(part => [part.prefix, part.surname, part.connector].filter(Boolean).join(' ').trim())
    .filter(Boolean)
  return surnames.join(' ') || person.profile?.name_surname?.trim() || ''
}

function personGivenName(person) {
  const given = person.primary_name?.first_name || person.profile?.name_given
  return given?.split(',').map(part => part.trim()).filter(Boolean).join(' ') || ''
}

function personName(person) {
  const {primary_name: name, profile} = person
  const given = personGivenName(person)
  const surname = personSurname(person)
  const suffix = name?.suffix?.trim() || profile?.name_suffix?.trim()
  return [given, surname, suffix].filter(Boolean).join(' ')
    || profile?.name_display || person.gramps_id || 'Unnamed person'
}

function lineName(person) {
  return personSurname(person) || person.gramps_id
}

function rootPersonLabel(person) {
  if (!person) return 'Search for a person'
  const displayName = personName(person)
  const years = person.profile?.birth?.date?.match(/\b\d{4}\b/g) ?? []
  const birth = [...new Set(years)].join('–')
  return birth ? `${displayName} (${birth})` : displayName
}

function viewUrl() {
  const url = new URL(window.location.href)
  return url.pathname.replace(/\/$/, '') === viewPath ? url : null
}

function readView(url) {
  const params = url.searchParams
  const depth = Number(params.get('generations'))
  const branchKey = params.get('line')
  const selectedKey = params.get('selected')
  return {
    rootId: params.get('root') || '',
    depth: depths.includes(depth) ? depth : defaultDepth,
    branchKey: branchKey === 'all' || /^[01]{1,2}$/.test(branchKey) ? branchKey : '',
    selectedKey: /^[01]{0,15}$/.test(selectedKey) ? selectedKey : null,
    rangeKey: params.get('range') || '',
    rangePage: Number(params.get('rangePage')) || 1,
  }
}

function nextStepItem(checklist) {
  return checklist.items.find(entry => entry.state === 'missing')
    ?? checklist.items.find(entry => entry.state === 'recorded')
    ?? checklist.items.find(entry => entry.review || entry.missingPlace || entry.proxy || ['review', 'unavailable'].includes(entry.state))
}

function nextStep(item, spouses) {
  if (!item) return ''
  const fact = item.label.toLowerCase()
  const spouse = spouses?.get(item.spouseHandle)
  if (item.state === 'missing' && spouse) return `Look for a ${fact} record for the union with ${personName(spouse)}.`
  if (item.state === 'missing') return `Look for a ${fact} record.`
  if (item.state === 'recorded') {
    const record = item.proxy ? item.event.type.toLowerCase() : fact
    return item.event?.citation_list?.length
      ? `Attach media to a citation for ${record}.` : `Find or attach a citation with media for ${record}.`
  }
  if (item.review) return `Review the differing ${fact} entries.`
  if (item.missingPlace) return `Find the place for the ${fact} event.`
  if (item.state === 'review' && item.reason) return item.reason
  return `Review the available ${fact} evidence.`
}

const recordHolds = new WeakMap()

function showRecordPreview(button, type, grampsId, pinned = false) {
  if (!customElements.get('grampsjs-object-preview')) return
  window.dispatchEvent(new CustomEvent('object:preview-show', {
    detail: {objectType: type, grampsId, anchorRect: button.getBoundingClientRect(), pinned},
  }))
}

function hideRecordPreview() {
  window.dispatchEvent(new CustomEvent('object:preview-hide'))
}

function startRecordHold(event, type, grampsId) {
  if (!event.isPrimary) return
  const button = event.currentTarget
  cancelRecordHold(event)
  recordHolds.delete(button)
  if (event.pointerType !== 'touch' ||
      !customElements.get('grampsjs-object-preview')) return
  const hold = {pointerId: event.pointerId, x: event.clientX, y: event.clientY, opened: false}
  hold.timer = setTimeout(() => {
    if (!button.isConnected) return
    hold.opened = true
    showRecordPreview(button, type, grampsId, true)
  }, 500)
  recordHolds.set(button, hold)
}

function cancelRecordHold(event) {
  const hold = recordHolds.get(event.currentTarget)
  if (hold?.pointerId === event.pointerId) clearTimeout(hold.timer)
}

class ResearchProgress extends LitElement {
  static styles = styles
  static properties = {
    appState: {attribute: false},
    active: {type: Boolean},
    rootId: {state: true},
    rootPerson: {state: true},
    depth: {state: true},
    result: {state: true},
    loading: {state: true},
    problem: {state: true},
    branchKey: {state: true},
    rangeKey: {state: true},
    rangePage: {state: true},
    selected: {state: true},
    evidence: {state: true},
    spouses: {state: true},
    evidenceProblem: {state: true},
    completionWrite: {state: true},
    completionProblem: {state: true},
    citationRefresh: {state: true},
    citationRefreshProblem: {state: true},
  }

  constructor() {
    super()
    this.rootId = ''
    this.depth = defaultDepth
    this.branchKey = ''
    this.rangeKey = ''
    this.rangePage = 1
    this.themeObserver = new MutationObserver(() => this.syncTheme())
    this.restoreHistory = () => {
      if (this.active && viewUrl()) void this.restoreView()
    }
    this.refresh = event => {
      if (event.detail?.researchProgress === this) return
      if (this.active && viewUrl()) void this.restoreView({reload: true})
      else this.reloadOnReturn = true
    }
  }

  syncTheme() {
    this.toggleAttribute('data-dark-theme', document.documentElement.dataset.theme === 'dark')
  }

  connectedCallback() {
    super.connectedCallback()
    this.syncTheme()
    this.themeObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']})
    window.addEventListener('db:changed', this.refresh)
    window.addEventListener('popstate', this.restoreHistory)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this.themeObserver.disconnect()
    window.removeEventListener('db:changed', this.refresh)
    window.removeEventListener('popstate', this.restoreHistory)
    this.hidePersonPreview()
    this.result = undefined
    this.request = undefined
    this.loading = false
    this.selected = undefined
    this.evidence = undefined
    this.spouses = undefined
  }

  updated(changes) {
    if (this.claimPanel) {
      const dialog = this.renderRoot.querySelector('.claim-review-dialog')
      if (dialog && !dialog.open) dialog.showModal()
    }
    if (this.actionPanel) {
      const taskDialog = this.renderRoot.querySelector('.research-task-dialog')
      if (taskDialog && !taskDialog.open) taskDialog.showModal()
      if (taskDialog && this.actionPanel.focusHeading) {
        this.actionPanel.focusHeading = false
        taskDialog.querySelector('h2')?.focus()
      }
    }
    const previous = changes.get('appState')
    const treeChanged = previous?.dbInfo?.database?.id !== this.appState?.dbInfo?.database?.id
    const permissionsChanged = previous?.permissions?.canViewPrivate !== this.appState?.permissions?.canViewPrivate
    const accountChanged = previous?.auth?.claims?.sub !== this.appState?.auth?.claims?.sub
    if (changes.has('appState') && this.personTasksPanel?.app !== this.appState) {
      this.personTasksPanel = undefined
      this.actionPanel = undefined
      if (this.active && !treeChanged && !permissionsChanged && !accountChanged && this.selected?.person &&
        this.appState?.permissions?.canViewPrivate) void this.openPersonTasks(this.selected.person, false)
    }
    const homeArrived = !this.rootId && !!this.appState?.settings?.homePerson
    if (changes.has('active') && !this.active) {
      this.hidePersonPreview()
      hideRecordPreview()
      this.claimPanel = undefined
      this.actionPanel = undefined
      this.personTasksPanel = undefined
    }
    if (changes.has('appState') && (treeChanged || permissionsChanged || accountChanged || !this.appState?.apiGet)) {
      this.hidePersonPreview()
      this.result = undefined
      this.request = undefined
      this.loading = false
      this.selected = undefined
      this.claimPanel = undefined
      this.actionPanel = undefined
      this.personTasksPanel = undefined
      this.evidence = undefined
      this.spouses = undefined
      this.problem = ''
      this.branchKey = ''
      this.rootId = ''
      this.rootPerson = undefined
      this.renderRoot.querySelector('grampsjs-form-select-object')?.reset()
    }
    if (this.active && this.appState?.apiGet && (
      changes.has('active') || (changes.has('appState') && (treeChanged || permissionsChanged || accountChanged || homeArrived || !previous?.apiGet))
    )) void this.restoreView()
  }

  writeView({rootId = this.rootId, depth = this.depth, branchKey = this.branchKey,
    selectedKey = this.selected?.key, rangeKey = this.rangeKey, rangePage = this.rangePage} = {},
  {replace = false} = {}) {
    const url = viewUrl()
    if (!url || !this.active) return
    const current = url.href
    for (const [name, value] of [
      ['root', rootId || null], ['generations', depth], ['line', branchKey || null], ['selected', selectedKey],
      ['range', rangeKey || null], ['rangePage', rangeKey && rangePage > 1 ? rangePage : null],
    ]) {
      if (value == null) url.searchParams.delete(name)
      else url.searchParams.set(name, value)
    }
    if (url.href !== current) {
      const {history} = window
      if (replace) history.replaceState(history.state, '', url)
      else history.pushState(history.state, '', url)
    }
  }

  async restoreView({reload = false} = {}) {
    const url = viewUrl()
    if (!url || !this.active || !this.appState?.apiGet) return
    const view = readView(url)
    const rootId = view.rootId || this.appState.settings?.homePerson
    if (!rootId) {
      this.depth = view.depth
      return
    }

    if (reload || this.reloadOnReturn || !this.result || this.rootId !== rootId || this.depth !== view.depth) {
      this.reloadOnReturn = false
      this.rootId = rootId
      this.depth = view.depth
      if (this.rootPerson?.gramps_id !== rootId) this.rootPerson = undefined
      await this.load(() => {
        if (window.location.href === url.href && this.active) this.applyView(view)
      })
      return
    }
    const previousSelection = this.selected
    this.applyView(view)
    if (previousSelection && previousSelection === this.selected && this.result.checklists &&
        previousSelection.person && this.appState.permissions?.canViewPrivate && !this.personTasksPanel) {
      void this.openPersonTasks(previousSelection.person, false)
    }
  }

  applyView(view) {
    const {rows} = this.result
    const deep = view.depth > detailedDepth
    const defaultLine = deep ? 'all' : rows[Math.min(2, rows.length - 1)].find(slot => slot.person)?.key ?? ''
    const validLine = view.branchKey === 'all' ? deep : view.branchKey &&
      rows[view.branchKey.length]?.some(slot => slot.key === view.branchKey && slot.person)
    this.branchKey = validLine ? view.branchKey : defaultLine
    const match = deep && /^(\d{1,2}):(\d{1,5})$/.exec(view.rangeKey)
    const row = match && rows[Number(match[1])]
    const summary = row && this.summarize(row, Number(match[1]))
    const segment = summary && summary.segments.find(entry => entry.start === Number(match[2]))
    this.rangeKey = segment?.size > 1 && segment.members.length ? `${summary.generation}:${segment.start}` : ''
    this.rangePage = this.rangeKey && Number.isInteger(view.rangePage)
      ? Math.max(1, Math.min(view.rangePage, Math.ceil(segment.members.length / membersPerPage))) : 1
    const selected = view.selectedKey == null ? undefined
      : rows[view.selectedKey.length]?.find(slot => slot.key === view.selectedKey)
    if (selected !== this.selected) {
      if (selected) {
        void this.select(selected, {writeHistory: false})
        if (selected.person) void this.updateComplete?.then(() => {
          if (this.selected === selected) this.viewChecklist()
        })
      }
      else {
        this.selected = undefined
        this.claimPanel = undefined
        this.actionPanel = undefined
        this.personTasksPanel = undefined
        this.evidence = undefined
        this.spouses = undefined
      }
    }
    this.writeView({}, {replace: true})
  }

  async load(onPedigree) {
    this.hidePersonPreview()
    const request = Symbol()
    this.request = request
    this.loading = true
    this.problem = ''
    this.selected = undefined
    this.evidence = undefined
    this.spouses = undefined
    this.branchKey = ''
    this.result = undefined
    try {
      const apiGet = this.appState.apiGet
      const result = await loadResearch(path => {
        if (this.request !== request) throw new Error('The chart request was replaced.')
        return apiGet(path)
      }, this.rootId, this.depth, {
        allowLivingEstimate: this.appState.permissions?.canViewPrivate,
        onVitals: vitals => {
          if (this.request !== request || !viewUrl()) return
          this.result = vitals
          if (this.selected?.person) void this.loadSelection(this.selected, this.selectionRequest)
        },
        onPedigree: pedigree => {
          if (this.request !== request) return
          this.result = pedigree
          this.rootPerson = pedigree.root
          onPedigree?.()
        },
      })
      if (this.request !== request) return false
      if (!viewUrl()) {
        this.result = undefined
        this.selected = undefined
        return false
      }
      const vitalsShown = Boolean(this.result?.checklists)
      this.result = result
      this.rootPerson = result?.root
      if (!result) this.problem = 'No visible person matches that Gramps ID.'
      if (!vitalsShown && this.selected?.person) void this.loadSelection(this.selected, this.selectionRequest)
      return Boolean(result)
    } catch {
      if (this.request === request) this.problem = this.result
        ? 'Vital records and citations could not load. Try refreshing.'
        : 'The chart could not load. Try refreshing.'
    } finally {
      if (this.request === request) this.loading = false
    }
    return false
  }

  chooseRoot(event) {
    event.stopPropagation()
    this.setRoot(event.detail.objects[0]?.object)
  }

  setRoot(person) {
    if (!person?.gramps_id) return
    this.rootPerson = person
    this.writeView({rootId: person.gramps_id, branchKey: '', selectedKey: null, rangeKey: '', rangePage: 1})
    void this.restoreView()
  }

  async selectOverview(slot) {
    const {rows} = this.result
    const branchDepth = Math.min(2, rows.length - 1)
    const prefix = slot.key.slice(0, branchDepth)
    if (prefix) {
      const lines = rows[branchDepth].filter(line => line.person && line.key.startsWith(prefix))
      const sameSurname = slot.person && lines.find(line =>
        lineName(line.person).toLowerCase() === lineName(slot.person).toLowerCase()
      )
      const line = sameSurname || lines.find(line => line.key === this.branchKey) || lines[0]
      if (line) this.branchKey = line.key
      else if (slot.person && prefix.length < branchDepth) this.branchKey = prefix
    }
    void this.select(slot)
    await this.updateComplete
    if (this.selected !== slot) return
    const pane = this.renderRoot?.querySelector('.branch-scroll')
    const tile = pane?.querySelector('.cell[aria-pressed="true"]')
    if (!tile) return
    const {left, right} = tile.getBoundingClientRect()
    const viewport = pane.getBoundingClientRect()
    if (left < viewport.left) pane.scrollLeft += left - viewport.left
    else if (right > viewport.right) pane.scrollLeft += Math.min(left - viewport.left, right - viewport.right)
  }

  async select(slot, {writeHistory = true} = {}) {
    const selectionRequest = this.selectionRequest = {}
    this.claimPanel = undefined
    this.reviewStatuses = new Map()
    this.actionPanel = undefined
    this.personTasksPanel = undefined
    this.selected = slot
    this.citationRefreshProblem = undefined
    this.taskWriteProblem = undefined
    if (writeHistory) this.writeView()
    this.completionProblem = undefined
    this.evidence = undefined
    this.spouses = undefined
    this.evidenceProblem = false
    if (slot.person && this.result?.checklists) await this.loadSelection(slot, selectionRequest)
  }

  async loadSelection(slot, selectionRequest) {
    const result = this.result
    const {items} = result.checklists.get(slot.person.handle)
    const reviews = this.reviewStatuses
    const app = this.appState
    if (app.permissions?.canViewPrivate) {
      void this.openPersonTasks(slot.person, false)
      const claims = [...items, ...this.residenceEvents(slot.person).map(event => ({event}))]
        .flatMap(item => item.family ? [item] : [
          item, ...(item.alternatives ?? []).map(event => ({
            event, alternatives: [item.event, ...item.alternatives.filter(other => other !== event)],
          })),
        ])
      void Promise.allSettled(claims.map(async ({event, family, alternatives}) => {
        const record = family ?? event
        if (!event) return
        const kind = family ? 'families' : 'events'
        const notes = await loadReviewNotes(app.apiGet, `/api/${kind}/${encodeURIComponent(record.handle)}`)
        if (!notes.size || this.selected !== slot || this.result !== result || this.selectionRequest !== selectionRequest) return
        const load = async citation => {
          const key = citation ? citationReviewKey(event, family, citation) : record
          const target = await claimReviewTarget(event, family, alternatives, app.apiGet, citation)
          const saved = await loadAttachedClaimReview(app.apiGet, target, notes)
          if (saved && this.selected === slot && this.result === result && this.selectionRequest === selectionRequest && !reviews.has(key)) {
            reviews.set(key, this.reviewStatus(saved, target))
            this.requestUpdate()
          }
        }
        await Promise.allSettled([load(), ...(event.citation_list ?? [])
          .filter(handle => result.citations.has(handle)).map(load)])
      }))
    }
    const [evidence, spouses] = await Promise.allSettled([
      loadEvidence(app.apiGet, items, result.citations),
      loadSpouses(app.apiGet, items),
    ])
    if (this.selected !== slot || this.result !== result || this.selectionRequest !== selectionRequest) return
    if (evidence.status === 'fulfilled') this.evidence = evidence.value
    else this.evidenceProblem = true
    if (spouses.status === 'fulfilled') this.spouses = spouses.value
  }

  async refreshCitations() {
    const slot = this.selected
    const app = this.appState
    const result = this.result
    if (!slot?.person || this.citationRefresh) return
    const request = {}
    this.citationRefresh = request
    this.citationRefreshProblem = undefined
    try {
      const fresh = await loadResearch(app.apiGet, slot.person.gramps_id, 0, {
        allowLivingEstimate: app.permissions?.canViewPrivate,
      })
      if (this.selected !== slot || this.appState !== app || this.result !== result) return
      if (!fresh || fresh.root.handle !== slot.person.handle) throw new Error('Person unavailable')
      for (const [handle, event] of fresh.events) result.events.set(handle, event)
      for (const event of fresh.events.values()) {
        for (const handle of event.citation_list ?? []) result.citations.delete(handle)
      }
      for (const [handle, citation] of fresh.citations) result.citations.set(handle, citation)
      for (const [handle, family] of fresh.families) result.families.set(handle, family)
      result.checklists.set(fresh.root.handle, fresh.checklists.get(fresh.root.handle))
      for (const row of result.rows) for (const entry of row) {
        if (entry.person?.handle === fresh.root.handle) entry.person = fresh.root
      }
      if (result.root.handle === fresh.root.handle) this.rootPerson = result.root = fresh.root
      await this.select(slot, {writeHistory: false})
    } catch {
      if (this.selected === slot && this.appState === app && this.result === result) this.citationRefreshProblem = true
    } finally {
      if (this.citationRefresh === request) this.citationRefresh = undefined
    }
  }

  async toggleDone(person) {
    const app = this.appState
    if (this.completionWrite || !this.canMarkDone) return
    const tree = app.dbInfo?.database?.id
    this.completionWrite = true
    this.completionProblem = undefined
    try {
      const attributes = await setResearchDone(app, person.handle, !isResearchDone(person))
      if (tree !== this.appState?.dbInfo?.database?.id) return
      for (const slot of this.result?.rows.flat() ?? []) {
        if (slot.person?.handle === person.handle) slot.person.attribute_list = attributes
      }
      window.dispatchEvent(new CustomEvent('db:changed', {detail: {researchProgress: this}}))
    } catch {
      if (tree === this.appState?.dbInfo?.database?.id) {
        this.completionProblem = {handle: person.handle}
      }
    } finally {
      this.completionWrite = undefined
    }
  }

  get canMarkDone() {
    return this.appState?.permissions?.canEdit && this.appState.permissions.canViewPrivate && this.appState.apiPut
  }

  showPersonPreview(anchor, grampsId) {
    if (window.matchMedia('(hover: none)').matches) return
    this.previewAnchor = anchor
    // Use the shared preview and chart timing from Gramps Web's Family Tree.
    window.dispatchEvent(new CustomEvent('object:preview-show', {
      detail: {objectType: 'person', grampsId, anchorRect: anchor.getBoundingClientRect(), chart: true},
    }))
  }

  hidePersonPreview(anchor = this.previewAnchor) {
    if (!anchor || anchor !== this.previewAnchor) return
    this.previewAnchor = undefined
    window.dispatchEvent(new CustomEvent('object:preview-hide'))
  }

  link(type, object, label) {
    if (!object?.gramps_id) return nothing
    const path = `${type}/${encodeURIComponent(object.gramps_id)}`
    const preview = ['citation', 'event', 'family', 'person'].includes(type)
    return html`
      <a href=${`/${path}`} class=${type === 'task' ? 'task-native-link' : 'record-link'} aria-label=${label} title=${label}
        @pointerenter=${preview ? event => {
          if (event.pointerType === 'mouse') showRecordPreview(event.currentTarget, type, object.gramps_id)
        } : nothing}
        @pointerleave=${preview ? event => {
          if (event.pointerType === 'mouse') hideRecordPreview()
        } : nothing}
        @focus=${preview ? event => {
          if (event.currentTarget.matches(':focus-visible')) showRecordPreview(event.currentTarget, type, object.gramps_id)
        } : nothing}
        @blur=${preview ? hideRecordPreview : nothing}
        @pointerdown=${preview ? event => startRecordHold(event, type, object.gramps_id) : nothing}
        @pointermove=${preview ? event => {
          const hold = recordHolds.get(event.currentTarget)
          if (hold && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 10) cancelRecordHold(event)
        } : nothing}
        @pointerup=${preview ? cancelRecordHold : nothing}
        @pointercancel=${preview ? cancelRecordHold : nothing}
        @contextmenu=${preview ? event => {
          if (recordHolds.has(event.currentTarget)) event.preventDefault()
        } : nothing}
        @click=${event => {
          const button = event.currentTarget
          const held = recordHolds.get(button)?.opened
          recordHolds.delete(button)
          if (held && event.detail !== 0) {
            event.preventDefault()
            return
          }
          if (event.defaultPrevented || event.button !== 0 ||
              event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          this.dispatchEvent(new CustomEvent('nav', {
            detail: {path},
            bubbles: true,
            composed: true,
          }))
        }}>
        ${type === 'task' ? label : html`<grampsjs-icon .path=${recordIcons[type]} color="currentColor" aria-hidden="true"></grampsjs-icon>`}
      </a>
    `
  }

  render() {
    if (!this.active) return nothing
    return html`
      <main>
        <header class="chart-header">
          <h1>${viewTitle}</h1>
          <div class="chart-controls">
            <div class="root-picker">
              <span id="root-person-label">Root person</span>
              <button type="button" class="root-control" aria-labelledby="root-person-label root-person-value"
                aria-haspopup="dialog" ?disabled=${!this.appState?.apiGet}
                @click=${() => this.renderRoot.querySelector('grampsjs-form-select-object')?.open()}>
                <span id="root-person-value">${rootPersonLabel(this.rootPerson)}</span>
                <grampsjs-icon .path=${mdiMagnify} color="currentColor" aria-hidden="true"></grampsjs-icon>
              </button>
              <grampsjs-form-select-object objectType="person" hideButton .appState=${this.appState}
                @select-object:changed=${this.chooseRoot}></grampsjs-form-select-object>
            </div>
            <label>Generations <select @change=${event => {
              const depth = Number(event.target.value)
              this.writeView({depth, branchKey: '', selectedKey: null, rangeKey: '', rangePage: 1})
              void this.restoreView()
            }}>
              ${depths.map(depth => html`<option .value=${String(depth)} ?selected=${this.depth === depth}>${depth}</option>`)}
            </select></label>
          </div>
        </header>
        ${this.result ? html`<dialog class="task-dialog legend-dialog" aria-labelledby="legend-heading">
          <header class="task-dialog-header">
            <h2 id="legend-heading">Chart legend</h2>
            <button type="button" aria-label="Close legend" @click=${event => event.currentTarget.closest('dialog').close()}>×</button>
          </header>
          ${this.renderLegend(this.depth > detailedDepth)}
        </dialog>` : nothing}
        ${this.loading ? html`<p role="status">${!this.result ? 'Loading ancestors…' : this.result.checklists
          ? 'Checking living status…' : 'Loading vital records and citations…'}</p>` : nothing}
        ${this.problem ? html`<p role="alert">${this.problem}</p>` : nothing}
        ${this.result ? this.renderChart() : nothing}
        ${this.selected ? this.renderSelection() : nothing}
      </main>
    `
  }

  renderLegendControl() {
    return html`<div class="pedigree-card-actions">
      <h2>Pedigree overview</h2>
      <button type="button" class="record-link legend-control" aria-haspopup="dialog" aria-label="Legend" title="Chart legend"
              @click=${() => this.renderRoot.querySelector('.legend-dialog')?.showModal()}>
              <grampsjs-icon .path=${mdiHelpCircleOutline} color="currentColor" aria-hidden="true"></grampsjs-icon>
            </button>
    </div>`
  }

  renderChart() {
    const {rows} = this.result
    const depth = rows.length - 1
    if (depth > detailedDepth) return this.renderDeepOverview(rows)

    const branchDepth = Math.min(depth, 2)
    const dense = depth > 5
    const minChartWidth = 2 ** depth * (dense ? 3 : 8) + 44
    const branches = rows[branchDepth].filter(slot => slot.person)
    const activeBranch = this.branchKey || branches[0]?.key || ''
    const branchSlots = rows.slice(activeBranch.length).map(row =>
      row.filter(slot => slot.key.startsWith(activeBranch))
    )

    return html`
      <section class="pedigree-panel" aria-label="Pedigree overview">
        ${this.renderLegendControl()}
        <div class="chart-scroll" role="region" aria-label="Ancestor chart" tabindex="0"
          @scroll=${() => this.hidePersonPreview()}>
          <div class="chart" ?data-dense=${dense} style=${`min-width: ${minChartWidth}px`}>
            ${branches.length ? html`<div class="chart-row" style="grid-row:1">
              <span class="generation-label">Line</span>
              <div class="chart-track" style=${`--columns:${2 ** branchDepth}`}>
                ${branches.map(slot => html`
                  <button type="button" class="branch-button" style=${`grid-column:${this.column(slot.key)}`}
                    aria-pressed=${slot.key === activeBranch} title=${personName(slot.person)}
                    @click=${() => {
                      this.hidePersonPreview()
                      this.branchKey = slot.key
                      void this.select(slot)
                    }}>${lineName(slot.person)}</button>
                `)}
              </div>
            </div>` : nothing}
            ${rows.map((row, generation) => html`<div class="chart-row"
              style=${`grid-row:${depth - generation + (branches.length ? 2 : 1)}`}>
              <span class="generation-label">${generation ? `Gen. ${generation}` : 'Root'}</span>
              <div class="chart-track" style=${`--columns:${2 ** generation}`}>
                ${row.map(slot => this.cell(slot, generation === depth ? 'square' : 'overview', {
                  column: this.column(slot.key),
                  branchTone: activeBranch && generation >= branchDepth
                    ? (slot.key.startsWith(activeBranch) ? 'active' : 'muted')
                    : nothing,
                }))}
              </div>
            </div>`)}
          </div>
        </div>
      </section>
      ${this.renderBranch(rows, activeBranch, branchSlots)}
    `
  }

  band(slot) {
    if (!slot.person) return 'Unresolved parent'
    return isResearchDone(slot.person) ? 'Done' : this.result.checklists?.get(slot.person.handle)?.band ?? unassessed
  }

  summarize(row, generation) {
    return summarizeGeneration(row, generation, this.branchKey, slot => this.band(slot))
  }

  chooseLine(branchKey) {
    this.writeView({branchKey, selectedKey: null, rangeKey: '', rangePage: 1})
    void this.restoreView()
  }

  chooseSegment(generation, segment) {
    if (segment.size === 1) {
      this.rangeKey = ''
      this.rangePage = 1
      void this.select(segment.members[0])
    } else {
      this.writeView({rangeKey: `${generation}:${segment.start}`, selectedKey: null, rangePage: 1})
      void this.restoreView()
    }
  }

  renderDeepOverview(rows) {
    const lines = rows[2].filter(slot => slot.person)
    const summaries = rows.map((row, generation) => this.summarize(row, generation)).reverse()
    let activeRange
    return html`
      <section class="pedigree-panel" aria-label="Pedigree overview">
        ${this.renderLegendControl()}
        <div class="deep-lines" aria-label="Filter pedigree by line">
          <button type="button" class="branch-button" aria-pressed=${this.branchKey === 'all'}
            @click=${() => this.chooseLine('all')}>Whole tree</button>
          ${lines.map(slot => html`
            <button type="button" class="branch-button" aria-pressed=${this.branchKey === slot.key}
              title=${personName(slot.person)} @click=${() => this.chooseLine(slot.key)}>${lineName(slot.person)}</button>
          `)}
        </div>
        <div class="deep-chart">
          ${summaries.map(({generation, positions, identified, segments}) => html`
            <div class="deep-row">
              <span class="generation-label">${generation ? `Gen. ${generation}` : 'Root'}</span>
              <div class="chart-track" style=${`--columns:${segments.length}`}>
                ${segments.map(segment => {
                  const rangeKey = `${generation}:${segment.start}`
                  const single = segment.size === 1
                  const slot = segment.members[0]
                  const active = single ? slot && this.selected === slot : this.rangeKey === rangeKey
                  if (active && !single) activeRange = {generation, segment}
                  const description = this.segmentDescription(segment)
                  return segment.members.length ? html`
                    <button type="button" class="deep-segment" aria-pressed=${Boolean(active)}
                      aria-label=${`Gen. ${generation}. ${description}`} title=${description}
                      @click=${() => this.chooseSegment(generation, segment)}>
                      ${[...Object.keys(bandSymbols), unassessed].map(band => segment.counts.get(band) ? html`
                        <span data-band=${band} style=${`flex-grow:${segment.counts.get(band)}`}></span>
                      ` : nothing)}
                      ${segment.size > segment.members.length ? html`
                        <span data-band=${beyondKnown} style=${`flex-grow:${segment.size - segment.members.length}`}></span>
                      ` : nothing}
                    </button>` : html`<span class="deep-segment" data-band=${beyondKnown}></span>`
                })}
              </div>
              <span class="deep-count" aria-label=${`${identified} of ${positions} positions identified`}>
                ${identified.toLocaleString()} / ${positions.toLocaleString()}
              </span>
            </div>
          `)}
        </div>
      </section>
      ${activeRange ? this.renderRange(activeRange) : nothing}
    `
  }

  segmentDescription({start, size, members, counts}) {
    if (size === 1) {
      const slot = members[0]
      return slot?.person ? `${personName(slot.person)} · ${this.band(slot)}` : 'Unresolved parent'
    }
    const identified = members.length - (counts.get('Unresolved parent') ?? 0)
    const statuses = [...counts].map(([band, count]) => `${band}: ${count}`)
    const beyond = size - members.length
    if (beyond) statuses.push(`${beyondKnown}: ${beyond}`)
    return `Positions ${(start + 1).toLocaleString()}–${(start + size).toLocaleString()} · ${identified} identified · ${statuses.join(' · ')}`
  }

  renderRange({generation, segment}) {
    const pages = Math.ceil(segment.members.length / membersPerPage)
    const first = (this.rangePage - 1) * membersPerPage
    const changePage = rangePage => {
      this.writeView({rangePage})
      void this.restoreView()
    }
    return html`
      <section class="pedigree-panel range-detail" aria-labelledby="range-heading">
        <h2 id="range-heading">Generation ${generation}</h2>
        <p class="range-summary">${this.segmentDescription(segment)}</p>
        <div class="range-members">
          ${segment.members.slice(first, first + membersPerPage).map(slot => this.cell(slot, 'branch'))}
        </div>
        ${pages > 1 ? html`
          <div class="range-pages">
            <button type="button" class="branch-button" ?disabled=${this.rangePage === 1}
              @click=${() => changePage(this.rangePage - 1)}>Previous</button>
            <span>Page ${this.rangePage} of ${pages}</span>
            <button type="button" class="branch-button" ?disabled=${this.rangePage === pages}
              @click=${() => changePage(this.rangePage + 1)}>Next</button>
          </div>` : nothing}
      </section>
    `
  }

  column(key) {
    return (parseInt(key, 2) || 0) + 1
  }

  renderLegend(deep) {
    return html`
      <ul class="legend" aria-label="Status legend">
        ${Object.entries(bandSymbols).map(([band, symbol]) =>
          html`<li data-band=${band}>
            ${symbol ? html`<span class="status-symbol" aria-hidden="true">${symbol}</span> ` : nothing}${band}
          </li>`
        )}
        ${deep ? html`<li data-band=${beyondKnown}>${beyondKnown}</li>` : nothing}
      </ul>
    `
  }

  renderBranch(rows, key, branchRows) {
    const path = rows.slice(0, key.length + 1).map((row, depth) =>
      row.find(slot => slot.key === key.slice(0, depth))
    )
    const branch = path.at(-1)
    const columns = 2 ** (branchRows.length - 1)
    return html`
      <section class="pedigree-panel branch" aria-labelledby="branch-heading">
        <h2 id="branch-heading">${key ? `${lineName(branch.person)} line` : 'Family line'}</h2>
        <nav class="branch-path" aria-label="Path from root">
          ${path.map((slot, index) => html`
            ${index ? html`<span aria-hidden="true">›</span>` : nothing}
            ${this.cell(slot, 'path')}
          `)}
        </nav>
        <div class="branch-scroll" role="region" aria-label="Branch generations" tabindex="0"
          @scroll=${() => this.hidePersonPreview()}>
          <div class="branch-rows" style=${`--columns:${columns};min-width:${columns * 74}px`}>
            ${branchRows.slice(1).map((row, index) => {
              const span = columns / 2 ** (index + 1)
              return html`
                <div class="branch-generation">
                  <span class="generation-label">Gen. ${key.length + index + 1}</span>
                  <div class="chart-track">
                    ${row.map(slot => this.cell(slot, 'branch', {
                      column: (this.column(slot.key.slice(key.length)) - 1) * span + 1,
                      span,
                    }))}
                  </div>
                </div>
              `
            })}
          </div>
        </div>
      </section>
    `
  }

  cell(slot, layout, {column, span = 1, branchTone} = {}) {
    const checklist = this.result.checklists?.get(slot.person?.handle)
    const name = slot.person ? personName(slot.person) : slot.reason || gapNames[slot.state]
    const done = isResearchDone(slot.person)
    const description = checklist
      ? [done && 'Done', checklist.band, checklist.needsReview && checklist.band !== 'Needs review' && 'Needs review'].filter(Boolean).join(' · ')
      : slot.person ? this.band(slot) : slot.child ? `For ${personName(slot.child)}` : ''
    const band = this.band(slot)
    const grampsId = slot.person?.gramps_id
    const previews = grampsId && customElements.get('grampsjs-object-preview')
    const review = checklist?.needsReview && band !== 'Needs review' && (layout !== 'square' || !done)
    const symbol = bandSymbols[band]
    const inOverview = layout === 'overview' || layout === 'square'
    const surname = inOverview && slot.person ? personSurname(slot.person) || name : ''
    const given = surname ? personGivenName(slot.person) : ''
    const shortName = given && surname !== name ? `${[...given][0]}. ${surname}` : surname
    return html`<button type="button" class="cell ${layout}" data-band=${band}
        aria-label=${`${name}. ${description}`} title=${previews ? nothing : `${name} · ${description}`}
        aria-pressed=${this.selected === slot} data-branch-tone=${branchTone ?? nothing}
        style=${column ? `grid-column:${column} / span ${span}` : nothing}
        @mouseenter=${previews ? event => this.showPersonPreview(event.currentTarget, grampsId) : nothing}
        @mouseleave=${previews ? event => this.hidePersonPreview(event.currentTarget) : nothing}
        @click=${() => inOverview ? this.selectOverview(slot) : this.select(slot)}>
      ${symbol || review ? html`
        <span class="cell-marks" aria-hidden="true">
          ${symbol ? html`<span class="status-symbol">${symbol}</span>` : nothing}
          ${review ? html`<span class="review-mark">!</span>` : nothing}
        </span>` : nothing}
      ${inOverview
        ? surname ? html`
          <span class="cell-name overview-name" aria-hidden="true">
            <span class="name-surname">${surname}</span>
            <span class="name-short">${shortName}</span>
            <span class="name-full">${name}</span>
          </span>` : nothing
        : html`<span class="cell-name">${name}</span>`}
    </button>`
  }

  viewChecklist() {
    this.renderRoot?.querySelector('#selected-checklist')?.focus?.()
  }

  renderSelection() {
    const {person, child, family, key, state, reason} = this.selected
    if (!person) return html`
      <section class="detail" aria-label="Parent link">
        <h2>${gapNames[state]}</h2>
        <p>${reason || (state === 'missing' ? 'Look for a record that names this parent.' : 'Review the available parent-family records.')}</p>
        ${this.link('person', child, 'Open child in Gramps')}
        ${this.link('family', family, 'Open family in Gramps')}
      </section>`
    const checklist = this.result.checklists?.get(person.handle)
    const recommended = checklist && nextStepItem(checklist)
    const step = nextStep(recommended, this.spouses)
    const fact = recommended?.label.toLowerCase()
    const residences = this.residenceEvents(person)
    return html`
      <section class="detail" aria-label="Vital record checklist">
        <div class="detail-heading">
          <h2 id="selected-checklist" tabindex="-1">${personName(person)}</h2>
          ${this.link('person', person, 'Open person in Gramps')}
          ${checklist ? html`<div class="detail-actions">
            <button type="button" class="detail-action icon-action" ?disabled=${Boolean(this.citationRefresh)}
              @click=${this.refreshCitations}><grampsjs-icon .path=${mdiRefresh} color="currentColor" aria-hidden="true"></grampsjs-icon>${this.citationRefresh ? 'Refreshing citations…' : 'Refresh citations'}</button>
            ${key && person.gramps_id && person.gramps_id !== this.rootId
              ? html`<button type="button" class="detail-action" @click=${() => this.setRoot(person)}>Set as root</button>`
              : nothing}
            ${this.canMarkDone ? html`
              <button type="button" class="detail-action completion-button icon-action" aria-pressed=${isResearchDone(person)}
                ?disabled=${this.completionWrite} @click=${() => this.toggleDone(person)}>
                <grampsjs-icon .path=${mdiCheck} color="currentColor" aria-hidden="true"></grampsjs-icon>
                ${isResearchDone(person) ? 'Person research done · Reopen' : 'Mark person research done'}
              </button>
            ` : isResearchDone(person) ? html`<span class="done-label">✓ Person research done</span>` : nothing}
          </div>` : nothing}
        </div>
        ${checklist ? html`
        ${this.citationRefreshProblem ? html`<p role="alert">Citations could not be refreshed. Try again.</p>` : nothing}
        ${this.completionProblem?.handle === person.handle
          ? html`<p role="alert">The research status could not be saved. Try again.</p>` : nothing}
        <p class="detail-summary">
          ${checklist.cited} of ${checklist.applicable} assessed vital events cited
          ${checklist.excluded ? html`<span> · ${checklist.excluded} excluded</span>` : nothing}
        </p>
        ${step ? html`<div class="next-step"><strong class="next-step-label">Next step</strong><p>${step}</p>
        <div class="next-step-actions">
        ${this.link('event', recommended.event, `Open ${fact} event in Gramps`)}
        ${this.appState?.permissions?.canViewPrivate && this.appState.permissions.canAdd && this.appState.apiPost
          ? html`<button type="button" class="record-link" aria-label="Create research task" title="Create research task"
            @click=${() => this.newTask(person, recommended.event,
            recommended.state === 'recorded' ? `Find a ${fact} citation with media` : step.replace(/\.$/, ''))}>
            ${addTaskIcon}
          </button>` : nothing}
        </div></div>` : nothing}
        ${this.evidenceProblem ? html`<p role="alert">Citation details could not load.</p>` : nothing}
        <ul class="checklist">${checklist.items.map(item => this.renderItem(item))}</ul>
        <div class="optional-research">
          ${residences.length ? html`
            <details class="residence-research">
              <summary class="research-disclosure">
                <grampsjs-icon class="residence-disclosure-icon" .path=${mdiChevronRight} color="currentColor" aria-hidden="true"></grampsjs-icon>
                Residence claims <span class="task-count">${residences.length}</span>
              </summary>
              <ul class="residence-list" role="list">${repeat(residences, event => event.handle, event => html`
                <li>
                  <div class="residence-claim">
                    <span class="residence-date">${event.profile?.date || event.date?.text || 'Date not recorded'}</span>
                    <span class="residence-place">${event.profile?.place_name || (event.place ? 'Place details unavailable' : 'Place not recorded')}</span>
                    <span class="residence-actions">
                      <span class="residence-review">${this.renderReviewStatus(event)}
                        ${this.renderClaimReview(event, undefined, [], undefined, true)}</span>
                      <span>${this.link('event', event, 'Open residence in Gramps')}</span>
                      <span>${this.renderAddEventTask(event)}</span>
                    </span>
                  </div>
                  ${this.renderEventTasks(event)}
                </li>
              `)}</ul>
            </details>
          ` : nothing}
          ${this.renderPersonTasks(person)}
        </div>
        ${this.renderTaskDialog(person)}
        ${this.renderClaimReviewDialog()}` : nothing}
      </section>
    `
  }

  residenceEvents(person) {
    return [...new Set((person.event_ref_list ?? []).map(ref => ref.ref))]
      .map(handle => this.result.events?.get(handle)).filter(event => event?.type === 'Residence')
  }

  reviewStatus(saved, target) {
    const {basis, outcome, conclusion} = saved.review
    const stale = JSON.stringify(basis) !== JSON.stringify(target.basis)
    return {outcome: stale ? 'stale' : outcome, conclusion}
  }

  renderReviewStatus(event, family, alternatives, citation) {
    if (!this.appState?.permissions?.canViewPrivate) return nothing
    const record = citation ? citationReviewKey(event, family, citation) : family ?? event
    const status = this.reviewStatuses?.get(record)
    if (!status) return nothing
    const {outcome, conclusion} = status
    const {label, icon} = reviewOutcomes[outcome] ?? {
      label: outcome === 'stale' ? 'Evidence changed' : 'Reviewed',
      icon: mdiHelp,
    }
    const description = [(citation && citationOutcomes[outcome]) || label, conclusion].filter(Boolean).join(': ')
    const panel = this.claimPanel
    const expanded = Boolean(panel && panel.event === event && panel.family === family &&
      panel.citation === citation && panel.selected === this.selected && panel.app === this.appState)
    return html`<button type="button" class="claim-status" data-outcome=${outcome}
      aria-label=${`${expanded ? 'Close' : 'Open'} review · ${description}`} aria-expanded=${expanded}
      title=${outcome === 'stale' ? 'Evidence changed since this review was saved. Open the review to check it.' : `Review: ${description}`}
      ?disabled=${expanded && panel.busy}
      @click=${() => {
        if (expanded) {
          this.claimPanel = undefined
          this.requestUpdate()
          return
        }
        this.openClaimReview(event, family, alternatives, citation)
      }}>
      <grampsjs-icon .path=${icon} color="currentColor" aria-hidden="true"></grampsjs-icon>
    </button>`
  }

  renderItemStatus(state, label = itemStates[state].label) {
    return html`<span class="item-status" data-state=${state}>
      <grampsjs-icon .path=${itemStates[state].icon} color="currentColor" aria-hidden="true"></grampsjs-icon>
      ${label}
    </span>`
  }

  renderEvent(event, linkLabel, showAdd = true, review = false) {
    const date = event.profile?.date || event.date?.text || 'Date not recorded'
    const place = event.profile?.place_name || (event.place ? 'Place details unavailable' : '')
    const details = review
      ? this.renderItemStatus('review', `${date} · ${place || 'Place not recorded'}`)
      : place ? html`<span>${date} · ${place}</span>`
        : html`<span>${date} ·</span>${this.renderItemStatus('review', 'Place not recorded')}`
    return html`<div class="event-facts">
      ${details}
      ${this.link('event', event, linkLabel)}
      ${showAdd ? this.renderAddEventTask(event) : nothing}
    </div>`
  }

  visibleTaskEvents(person) {
    const refs = (person.event_ref_list ?? []).map(({ref}) => ref)
    for (const handle of person.family_list ?? []) {
      for (const {ref} of this.result?.families?.get(handle)?.event_ref_list ?? []) refs.push(ref)
    }
    return [...new Set(refs)].map(ref => this.result?.events?.get(ref)).filter(Boolean)
  }

  async openPersonTasks(person, expanded = true, retain = false) {
    const panel = {app: this.appState, selected: this.selected, expanded,
      entries: retain ? this.taskEntries() : undefined}
    this.personTasksPanel = panel
    this.requestUpdate()
    try {
      const entries = await loadResearchTasks(panel.app.apiGet)
      const events = new Map(this.visibleTaskEvents(person).map(event => [event.handle, event]))
      panel.entries = resolvePersonResearchTasks(entries, person, events)
    } catch (error) {
      panel.problem = error.message
    }
    if (this.personTasksPanel === panel) this.requestUpdate()
  }

  newTask(person, event, draftTitle = '') {
    const id = crypto.randomUUID()
    const parts = event ? ['event-task', person.handle, event.handle, id] : ['person-task', person.handle, id]
    void this.openResearchAction(parts, '', undefined, draftTitle)
  }

  taskEntries() {
    const panel = this.personTasksPanel
    return panel && this.appState?.permissions?.canViewPrivate &&
      panel.selected === this.selected && panel.app === this.appState ? panel.entries ?? [] : []
  }

  renderTaskRow(entry) {
    const {parts, title, status, priority} = entry
    const editable = this.appState.permissions.canEdit && this.appState.apiPut
    return html`<li class="task-row">
      <button type="button" class="detail-action" @click=${() => this.openResearchAction(parts, title, entry.source)}> ${title}</button>
      ${Object.entries({status, priority}).map(([name, value]) => taskControl(name, value, {
        title, row: true, disabled: !editable,
        change: event => this.quickTaskChange(entry, name, event),
      }))}
    </li>`
  }

  async quickTaskChange(entry, name, event) {
    const control = event.currentTarget
    const value = control.value
    const {appState: app, selected} = this
    const isActive = () => this.active && this.isConnected && this.selected === selected && this.appState === app
    if (this.taskWriteBusy || !app.permissions.canEdit || !app.apiPut) {
      control.value = entry[name]
      return
    }
    this.taskWriteBusy = true
    this.taskWriteProblem = ''
    try {
      const target = {...await researchActionTarget(entry.parts, entry.title), handle: entry.source.handle}
      const saved = this.actionPanel?.saved?.source.handle === target.handle
        ? this.actionPanel.saved : await loadResearchAction(app.apiGet, target)
      if (!saved || saved[name] !== entry[name]) throw new Error('This task changed in Gramps. Reload the tasks and try again.')
      const updated = await saveResearchAction(app, target, {[name]: value}, saved, isActive)
      if (!updated || !isActive()) return
      Object.assign(entry, {[name]: updated[name]})
      const peer = this.taskEntries().find(task => task.source.handle === target.handle)
      if (peer) peer[name] = updated[name]
      if (this.actionPanel?.saved?.source.handle === target.handle) this.actionPanel.saved = updated
      this.requestUpdate()
      if (selected?.person) void this.openPersonTasks(selected.person, this.personTasksPanel?.expanded, true)
      await this.updateComplete
      if (!control.isConnected && isActive()) {
        const selector = value === 'Done' ? '.person-tasks summary' : '.task-summary-toggle'
        const disclosure = this.renderRoot.querySelector(selector) ?? this.renderRoot.querySelector('.task-summary-toggle')
        disclosure?.focus()
      }
    } catch (error) {
      if (isActive()) {
        control.value = entry[name]
        this.taskWriteProblem = error.message
      }
    } finally {
      this.taskWriteBusy = false
      this.requestUpdate()
    }
  }

  renderPersonTasks(person) {
    if (!this.appState?.permissions?.canViewPrivate) return nothing
    const panel = this.personTasksPanel
    const entries = this.taskEntries()
    const active = entries.filter(entry => entry.status !== 'Done')
    const completed = entries.filter(entry => entry.status === 'Done')
    const groups = tasks => {
      const grouped = new Map()
      for (const task of tasks) {
        const key = task.event?.handle ?? task.group
        if (!grouped.has(key)) grouped.set(key, [])
        grouped.get(key).push(task)
      }
      return [...grouped.values()].map(group => html`
        <strong>${group[0].event ? this.taskEventLabel(group[0].event) : group[0].group}</strong>
        <ul class="person-task-list">${repeat(group, entry => entry.source.handle, entry => this.renderTaskRow(entry))}</ul>`)
    }
    return html`
      <div class="task-summary-header">
        <button type="button" class="research-disclosure task-summary-toggle" aria-expanded=${Boolean(panel?.expanded)}
          @click=${() => {
            if (!panel) return this.openPersonTasks(person)
            panel.expanded = !panel.expanded
            this.requestUpdate()
          }}>
          All tasks for this person <span class="task-count">${active.length} active ${active.length === 1 ? 'task' : 'tasks'}</span><span class="task-disclosure-icon" aria-hidden="true"></span>
        </button>
        ${this.appState.permissions.canAdd && this.appState.apiPost ? html`
          <button type="button" class="detail-action icon-action" @click=${() => this.newTask(person)}>
            ${addTaskIcon}
            Add task
          </button>` : nothing}
      </div>
      ${this.taskWriteProblem ? html`<p role="alert">${this.taskWriteProblem}
        <button type="button" @click=${() => this.openPersonTasks(person)}>Reload tasks</button></p>` : nothing}
      ${panel?.expanded ? html`<section class="person-tasks" aria-label="Research tasks">
        ${panel.problem ? html`<p role="alert">${panel.problem}
          <button type="button" @click=${() => this.openPersonTasks(person)}>Retry</button></p>` :
          !panel.entries ? html`<p role="status">Loading tasks…</p>` :
            active.length ? groups(active) : html`<p>No active tasks</p>`}
        <details><summary class="research-disclosure"><grampsjs-icon .path=${mdiCheck} color="currentColor" aria-hidden="true"></grampsjs-icon>Completed <span class="task-count">${completed.length}</span><span class="task-disclosure-icon" aria-hidden="true"></span></summary>${groups(completed)}</details>
      </section>` : nothing}`
  }

  taskAttachmentGroups(person) {
    const groups = new Map()
    for (const event of this.visibleTaskEvents(person)) {
      if (/^(attribute|change|gramps id|reference number)$/i.test(event.type)) continue
      if (!groups.has(event.type)) groups.set(event.type, [])
      groups.get(event.type).push(event)
    }
    return [...groups].sort(([left], [right]) => left.localeCompare(right))
  }

  taskEventLabel(event) {
    return [event.type, event.profile?.date || event.date?.text, event.profile?.place_name].filter(Boolean).join(' · ')
  }

  renderEventTasks(event) {
    if (!event || !this.appState?.permissions?.canViewPrivate) return nothing
    const entries = this.taskEntries().filter(entry => entry.event?.handle === event.handle && entry.status !== 'Done')
    return entries.length ? html`<details class="event-tasks">
      <summary class="event-disclosure"><grampsjs-icon class="event-disclosure-chevron" .path=${mdiChevronRight} aria-hidden="true"></grampsjs-icon><grampsjs-icon .path=${mdiFormatListChecks} aria-hidden="true"></grampsjs-icon> Research tasks</summary>
      <ul class="person-task-list">${repeat(entries, entry => entry.source.handle, entry => this.renderTaskRow(entry))}</ul>
    </details>` : nothing
  }

  renderAddEventTask(event) {
    const person = this.selected?.person
    if (!event || !person || !this.appState?.permissions?.canViewPrivate ||
      !this.appState.permissions.canAdd || !this.appState.apiPost) return nothing
    const label = `Add research task for ${this.taskEventLabel(event)}`
    return html`<button type="button" class="event-task-add" title=${label} aria-label=${label}
      @click=${() => this.newTask(person, event)}>
      ${addTaskIcon}
    </button>`
  }

  async openResearchAction(parts, title, source, draftTitle) {
    this.claimPanel = undefined
    const panel = {app: this.appState, selected: this.selected, key: JSON.stringify(parts), parts, title, source, draftTitle}
    this.actionPanel = panel
    this.requestUpdate()
    try {
      const target = await researchActionTarget(parts, title)
      if (this.actionPanel !== panel || this.appState !== panel.app || this.selected !== panel.selected) return
      if (source) target.handle = source.handle
      panel.saved = await loadResearchAction(panel.app.apiGet, target)
      if (source && !panel.saved) throw new Error('This task is no longer available. Reload tasks to refresh the list.')
      panel.target = target
    } catch (error) {
      panel.problem = error.message
    }
    this.requestUpdate()
  }

  async submitResearchAction(submit, panel) {
    submit.preventDefault()
    if (panel.busy) return
    const values = new FormData(submit.currentTarget)
    const title = String(values.get('title') ?? panel.title).trim()
    if (!title) return
    const fields = Object.fromEntries(['scope', 'rationale', 'status', 'priority', 'outcome', 'notes']
      .map(name => [name, String(values.get(name) ?? '').trim()]))
    fields.status ||= 'Open'
    fields.title = title
    const person = panel.selected?.person ?? panel.selected?.child
    const isActive = () => this.isConnected && this.active && this.appState === panel.app &&
      this.selected === panel.selected && this.actionPanel === panel
    if (!isActive() || !(panel.saved ? panel.app.permissions.canEdit : panel.app.permissions.canAdd)) return
    panel.busy = true
    panel.problem = undefined
    this.requestUpdate()
    try {
      let target = panel.target
      let baseline = panel.saved
      let parts = panel.parts
      if (!panel.source && panel.title === '') {
        const event = values.get('attachment')
        const id = panel.parts.at(-1)
        parts = event ? ['event-task', person.handle, event, id] : ['person-task', person.handle, id]
        target = await researchActionTarget(parts, title)
        baseline = await loadResearchAction(panel.app.apiGet, target)
      }
      const subject = person ? {handle: person.handle, name: personName(person)} : undefined
      const saved = !panel.saved && baseline ? baseline :
        await saveResearchAction(panel.app, {...target, title, person: subject}, fields, baseline, isActive)
      if (saved && isActive()) {
        if (saved.source.title !== title || Object.entries(fields).some(([name, value]) =>
          name !== 'title' && saved[name] !== value)) {
          throw new Error('Gramps returned different task values. Reload tasks to see the stored version.')
        }
        Object.assign(panel, {parts, key: JSON.stringify(parts), title, saved, source: saved.source,
          target: {...target, title}, editing: false, draftControls: undefined, focusHeading: true})
        if (panel.selected.person) void this.openPersonTasks(person, this.personTasksPanel?.expanded, true)
      }
    } catch (error) {
      panel.problem = error.message
    } finally {
      panel.busy = false
      this.requestUpdate()
    }
  }

  dismissTaskDialog() {
    if (this.actionPanel?.busy) return
    this.renderRoot.querySelector('.research-task-dialog')?.close()
    this.actionPanel = undefined
    this.taskWriteProblem = undefined
    this.requestUpdate()
  }

  renderTaskDialog(person) {
    const panel = this.actionPanel
    if (!panel || panel.app !== this.appState || panel.selected !== this.selected ||
      !this.appState.permissions?.canViewPrivate) return nothing
    const event = panel.saved && panel.parts[0] === 'event-task' &&
      this.visibleTaskEvents(person).find(entry => entry.handle === panel.parts[2])
    const title = panel.editing ? 'Edit task' : panel.saved?.source.title ?? 'New task'
    return html`<dialog class="task-dialog research-task-dialog" aria-labelledby="task-dialog-title" @cancel=${event => {
      event.preventDefault()
      this.dismissTaskDialog()
    }}>
      <header class="task-dialog-header">
        <small>${[event?.type, personName(person)].filter(Boolean).join(' · ')}</small>
        <button type="button" aria-label="Dismiss dialog" ?disabled=${panel.busy}
          @click=${() => this.dismissTaskDialog()}>×</button>
      </header>
      <h2 id="task-dialog-title" tabindex="-1">${title}</h2>
      ${this.renderResearchAction(panel.parts, panel.title)}
    </dialog>`
  }

  renderResearchAction(parts, title) {
    const app = this.appState
    if (!app?.permissions?.canViewPrivate) return nothing
    const panel = this.actionPanel
    if (panel?.key !== JSON.stringify(parts) || panel.app !== app || panel.selected !== this.selected) return nothing
    const saved = panel.saved
    const canWrite = saved ? app.permissions.canEdit && app.apiPut : app.permissions.canAdd && app.apiPost
    const editing = panel.target && canWrite && (!saved || panel.editing)
    const close = html`<button type="button" class="detail-action" ?disabled=${panel.busy}
      @click=${() => {
        if (editing && saved) {
          panel.editing = false
          panel.focusHeading = true
          panel.draftControls = undefined
        } else this.dismissTaskDialog()
        panel.problem = undefined
        this.requestUpdate()
      }}>${editing ? 'Cancel' : 'Close'}</button>`
    const person = panel.selected?.person
    const textField = (name, label) => html`<label class="task-text-field">${label}
      <textarea name=${name} maxlength="4000" .value=${saved?.[name] ?? ''}></textarea></label>`
    const result = saved?.outcome ?? ''
    const outcomes = ['', 'Evidence found', 'No evidence found', 'Inconclusive']
    if (!outcomes.includes(result)) outcomes.push(result)
    const controls = html`<div class="task-field-pair">
      ${Object.entries({status: saved?.status ?? 'Open', priority: saved?.priority ?? ''}).map(([name, value]) => html`
        <label>${name === 'status' ? 'Status' : 'Priority (optional)'}
          ${taskControl(name, editing ? panel.draftControls?.[name] ?? value : value, {
            title: editing ? undefined : saved?.source.title,
            disabled: !editing && !canWrite,
            change: editing ? event => {
              panel.draftControls = {...panel.draftControls, [name]: event.currentTarget.value}
              this.requestUpdate()
            } : event => this.quickTaskChange({
              parts, title: saved.source.title, source: saved.source, [name]: value,
            }, name, event),
          })}
        </label>`)}
    </div>`
    return html`<div class="task-editor">
      ${panel.problem ? html`<div role="alert">${panel.problem}</div>` : nothing}
      ${this.taskWriteProblem ? html`<div role="alert">${this.taskWriteProblem}</div>` : nothing}
      ${editing ? html`
        <form class="research-form person-task-form" @keydown=${saveFormOnShortcut}
          @submit=${event => this.submitResearchAction(event, panel)}>
          ${!title && person ? html`<label>Attach to
            <select name="attachment">
              <option value="">${personName(person)}</option>
              ${this.taskAttachmentGroups(person).map(([type, events]) => html`<optgroup label=${type}>${events.map(event => html`
                <option value=${event.handle} ?selected=${parts[0] === 'event-task' && parts[2] === event.handle}>
                  ${this.taskEventLabel(event)}
                </option>`)}</optgroup>`)}
            </select>
          </label>` : nothing}
          <label>Task title <input name="title" required maxlength="200" .value=${saved?.source.title ?? panel.draftTitle ?? title}></label>
          <details class="task-additional-fields" ?open=${Boolean(saved)}><summary>Research details</summary>
          ${textField('scope', 'Search scope')}
          ${textField('rationale', 'Rationale')}
          ${controls}
          <label>Search result (optional)
            <select name="outcome">${outcomes.map(value => html`
              <option value=${value} ?selected=${value === result}>${value || 'Select a result'}</option>`)}</select>
          </label>
          ${textField('notes', 'Notes (optional)')}
          </details>
          <div class="research-form-actions">
            <button type="submit" class="detail-action task-primary" aria-keyshortcuts="Meta+Enter Control+Enter" ?disabled=${panel.busy}>${saved ? 'Save changes' : 'Create task'}</button>
            ${close}
          </div>
        </form>` : saved ? html`
          ${controls}
          <dl>${[['Search scope', saved.scope], ['Rationale', saved.rationale],
            ['Search result', saved.outcome], ['Notes', saved.notes]]
            .filter(([label, value]) => value || label === 'Search scope' || label === 'Rationale')
            .map(([label, value]) => html`<dt>${label}</dt><dd>${value}</dd>`)}</dl>
          <div class="research-form-actions">
            ${canWrite ? html`<button type="button" class="detail-action task-primary" @click=${() => {
              panel.editing = true
              panel.focusHeading = true
              this.requestUpdate()
            }}>Edit task</button>` : nothing}
            ${this.link('task', saved.source, 'Open in Gramps')}
          </div>` : html`${!panel.problem ? html`<div role="status">${panel.target ? 'No task recorded' : 'Loading task…'}</div>` : nothing}${close}`}
    </div>`
  }

  async openClaimReview(event, family, alternatives, citation) {
    this.actionPanel = undefined
    const selected = this.selected
    const app = this.appState
    const panel = {event, family, citation, selected, app}
    this.claimPanel = panel
    this.requestUpdate()
    try {
      panel.target = await claimReviewTarget(event, family, alternatives, app.apiGet, citation)
      panel.saved = await loadAttachedClaimReview(app.apiGet, panel.target)
    } catch (error) {
      panel.problem = error.message
      panel.target = undefined
    }
    this.requestUpdate()
  }

  async submitClaimReview(submit, panel) {
    submit.preventDefault()
    const closeOnSave = shortcutSaves.has(submit.currentTarget)
    const fields = new FormData(submit.currentTarget)
    const conclusion = String(fields.get('conclusion') ?? '').trim()
    const outcome = String(fields.get('outcome') ?? '')
    if (!outcome || panel.busy) return
    const isActive = () => this.isConnected && this.active && this.selected === panel.selected &&
      this.appState === panel.app && this.claimPanel === panel
    panel.busy = true
    panel.problem = undefined
    this.requestUpdate()
    try {
      await saveClaimReview(panel.app, panel.target, {conclusion, outcome}, panel.saved, isActive)
      if (!isActive()) return
      panel.saved = await loadClaimReview(panel.app.apiGet, panel.target)
      if (!isActive()) return
      const record = panel.family ?? panel.event
      this.reviewStatuses ??= new Map()
      const key = panel.citation ? citationReviewKey(panel.event, panel.family, panel.citation) : record
      this.reviewStatuses.set(key, this.reviewStatus(panel.saved, panel.target))
      if (closeOnSave) this.closeClaimReview()
    } catch (error) {
      panel.problem = error.message
    } finally {
      panel.busy = false
      this.requestUpdate()
    }
  }

  closeClaimReview() {
    this.renderRoot?.querySelector('.claim-review-dialog')?.close()
    this.claimPanel = undefined
    this.requestUpdate()
  }

  renderClaimReviewDialog() {
    const panel = this.claimPanel
    if (!panel || panel.app !== this.appState || panel.selected !== this.selected ||
      !this.appState.permissions?.canViewPrivate) return nothing
    const {event, family, citation} = panel
    return html`<dialog class="task-dialog claim-review-dialog" aria-labelledby="claim-review-title"
      @cancel=${event => {
        event.preventDefault()
        if (!panel.busy) this.closeClaimReview()
      }}>
      <header class="task-dialog-header">
        <small>${this.taskEventLabel(event)}</small>
        <button type="button" aria-label="Dismiss dialog" ?disabled=${panel.busy}
          @click=${() => this.closeClaimReview()}>×</button>
      </header>
      <h2 id="claim-review-title">${citation ? 'Citation review' : 'Claim review'}</h2>
      ${this.renderClaimReview(event, family, [], citation)}
    </dialog>`
  }

  renderClaimReview(event, family, alternatives = [], citation, triggerOnly = false) {
    const app = this.appState
    if (!app?.permissions?.canViewPrivate) return nothing
    const record = family ?? event
    const key = citation ? citationReviewKey(event, family, citation) : record
    const canSave = this.canMarkDone && app.apiPost
    if (!canSave && !this.reviewStatuses?.has(key)) return nothing
    const panel = this.claimPanel
    if (triggerOnly || panel?.event !== event || panel.family !== family || panel.citation !== citation || panel.selected !== this.selected || panel.app !== app) {
      if (this.reviewStatuses?.has(key)) return nothing
      const label = citation ? 'Review citation' : 'Review claim'
      return html`<button type="button" class="record-link review-trigger" aria-label=${label} title=${label}
        @click=${() => this.openClaimReview(event, family, alternatives, citation)}>
        <grampsjs-icon .path=${mdiFileDocumentEditOutline} color="currentColor" aria-hidden="true"></grampsjs-icon>
      </button>`
    }
    const saved = panel.saved?.review
    const stale = saved && JSON.stringify(saved.basis) !== JSON.stringify(panel.target?.basis)
    const changes = stale ? describeReviewChanges(saved.snapshot, panel.target) : []
    const editing = canSave && panel.target && !panel.saved?.remapped
    const close = html`<button type="button" class="detail-action" ?disabled=${panel.busy}
      @click=${() => this.closeClaimReview()}>Close</button>`
    return html`<div class="research-editor claim-review-editor">
      ${panel.problem ? html`<div role="alert">${panel.problem}</div>` : nothing}
      ${stale ? html`<div class="review-evidence-warning">
        <strong>Evidence changed</strong>
        ${changes.length ? html`<ul class="evidence-list">${changes.map(change => html`<li>${change}</li>`)}</ul>`
          : html`<div>This older review doesn’t show what changed.</div>`}
        ${editing ? html`<div>Check the current evidence before saving again.</div>` : nothing}
      </div>` : nothing}
      ${saved ? html`<div class="saved-review-summary">
        <div><strong>${(citation && citationOutcomes[saved.outcome]) || reviewOutcomes[saved.outcome]?.label || 'Reviewed'}</strong>${saved.conclusion ? `: ${saved.conclusion}` : ''}</div>
        <div class="review-metadata">
        ${saved.createdAt ? html`<div>Created ${new Date(saved.createdAt).toLocaleString()}${saved.createdBy?.name ? ` by ${saved.createdBy.name}` : ''}</div>` : nothing}
        ${saved.updatedAt || saved.assessedAt ? html`<div>Last updated ${new Date(saved.updatedAt ?? saved.assessedAt).toLocaleString()}${saved.updatedBy?.name ? ` by ${saved.updatedBy.name}` : ''}</div>` : nothing}
        </div>
      </div>` : nothing}
      ${panel.saved?.remapped ? html`<div>This imported review is read-only. Open the claim in Gramps to inspect its Note.</div>` : nothing}
      ${editing ? html`
        <form class="research-form" @keydown=${saveFormOnShortcut} @submit=${submit => this.submitClaimReview(submit, panel)}>
          <label>Assessment
            <select name="outcome" required>
              <option value="" disabled ?selected=${!reviewOutcomes[saved?.outcome]}>Choose an assessment</option>
              ${Object.entries(reviewOutcomes).map(([value, {label}]) => html`
                <option value=${value} ?selected=${saved?.outcome === value}>${citation ? citationOutcomes[value] : label}</option>
              `)}
            </select>
          </label>
          <label>Reasoning (optional) <textarea name="conclusion" maxlength="4000">${saved?.conclusion ?? ''}</textarea></label>
          <div class="research-form-actions">
            <button type="submit" class="detail-action task-primary" ?disabled=${panel.busy}>Save review</button>
            ${close}
          </div>
        </form>` : !saved && !panel.problem ? html`<div role="status">${panel.target ? 'No review recorded' : 'Loading review…'}</div>` : nothing}
      ${editing ? nothing : close}
    </div>`
  }

  renderItem({label, event, state, family, spouseHandle, review, proxy, reason, alternatives}) {
    const taskCount = event && this.taskEntries().filter(entry => entry.event?.handle === event.handle && entry.status !== 'Done').length
    const reviewIcon = this.renderReviewStatus(event, family, alternatives)
    const spouse = this.spouses?.get(spouseHandle)
    const claimReview = event ? this.renderClaimReview(event, family, alternatives, undefined, true) : nothing
    return html`
      <li class="checklist-item">
        <div class="event-label">
          <span class="event-label-heading">
            <strong>${label}</strong>
            ${reviewIcon}
            ${claimReview}
            ${this.link('family', family, 'Open family in Gramps')}
          </span>
          ${spouse ? html`<div class="event-subheading">${personName(spouse)}</div>` : nothing}
        </div>
        <div class="event-evidence">
          ${event ? this.renderEvent(event, 'Open event in Gramps', false, review) : nothing}
          ${reason ? html`<div>${state === 'review' ? this.renderItemStatus('review', reason) : reason}</div>` : nothing}
          ${proxy ? html`<div>${this.renderItemStatus('review', `${event.type} used as a proxy`)}</div>` : nothing}
          ${review ? html`<div>Differing entries need review</div>` : nothing}
          ${alternatives?.length ? html`
            <ul class="evidence-list" aria-label="Alternate events">${alternatives.map(alternate => html`
              <li>${this.renderEvent(alternate, 'Open alternate event in Gramps', true, review)}
                ${this.renderEventTasks(alternate)}
                ${family ? nothing : this.renderClaimReview(alternate, undefined, [event, ...alternatives.filter(entry => entry !== alternate)], undefined, true)}</li>
            `)}</ul>
          ` : nothing}
          ${event?.citation_list?.length ? html`
            <details class="event-citations">
              <summary class="event-disclosure"><grampsjs-icon class="event-disclosure-chevron" .path=${mdiChevronRight} aria-hidden="true"></grampsjs-icon><grampsjs-icon .path=${mdiBookmark} color="currentColor" aria-hidden="true"></grampsjs-icon> ${event.citation_list.length} ${event.citation_list.length === 1 ? 'citation' : 'citations'} · ${event.citation_list.filter(handle => this.evidence?.citations.get(handle)?.media_list?.length).length} with media</summary>
              <ul class="citation-list" aria-label="Citations" role="list">${event.citation_list.map(handle => {
              const citation = this.evidence?.citations.get(handle)
              const source = this.evidence?.sources.get(citation?.source_handle)
              const statusMarker = citation ? this.renderReviewStatus(event, family, [], handle) : nothing
              const marker = citation && statusMarker === nothing
                ? this.renderClaimReview(event, family, [], handle, true) : statusMarker
              return html`<li class="citation-row">
                <span class="citation-marker">${marker === nothing ? html`<span aria-hidden="true">·</span>` : marker}</span>
                <span class="citation-text">
                  ${citation ? html`
                    <span>${source?.title || 'Source details unavailable'}</span>
                    ${citation.page ? html`<span class="citation-locator">${citation.page}</span>` : nothing}
                  ` : this.evidence || this.evidenceProblem ? 'Citation details unavailable' : 'Loading citation…'}
                </span>
                ${citation ? html`<span class="citation-actions">
                  ${citation.media_list?.length ? html`<span class="citation-media-count">${citation.media_list.length} media</span>` : html`
                    <span class="citation-media-warning" role="img" aria-label="No media attached" title="No media attached">
                      <grampsjs-icon .path=${mdiImageOffOutline} color="currentColor" aria-hidden="true"></grampsjs-icon>
                    </span>
                  `}
                  ${this.link('citation', citation, 'Open citation')}
                </span>` : nothing}
              </li>`
            })}</ul>
            </details>
          ` : nothing}
          ${this.renderEventTasks(event)}
        </div>
        <div class="claim-statuses">${this.renderItemStatus(state)}${taskCount ? html`<span class="task-count">${taskCount} active ${taskCount === 1 ? 'task' : 'tasks'}</span>` : nothing}${this.renderAddEventTask(event)}</div>
      </li>
    `
  }
}

export async function register(host) {
  await host.ready()
  if (!customElements.get(viewTag)) customElements.define(viewTag, ResearchProgress)
  host.registerView({
    name: 'overview',
    tag: viewTag,
    title: viewTitle,
    icon: mdiClipboardSearchOutline,
  })
}
