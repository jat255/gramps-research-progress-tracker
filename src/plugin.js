import {LitElement, html, nothing} from 'lit'
import {
  mdiAccount, mdiAccountMultiple, mdiCheck, mdiExclamation, mdiHelp, mdiAlertCircleOutline, mdiBookmark, mdiCalendar, mdiChevronRight, mdiFileDocumentEditOutline, mdiFormatListChecks,
  mdiCheckCircleOutline, mdiClipboardSearchOutline, mdiCloseCircleOutline, mdiHelpCircleOutline, mdiImageOffOutline, mdiMagnify, mdiMinusCircleOutline, mdiTextBoxOutline,
} from '@mdi/js'
import {claimReviewTarget, describeReviewChanges, isResearchDone, loadAttachedClaimReview, loadClaimReview, loadEvidence, loadPersonTasks, loadResearch, loadResearchAction, loadReviewNotes, loadSpouses, researchActionTarget, saveClaimReview, saveResearchAction, setResearchDone} from './api.js'
import {summarizeGeneration} from './overview.js'
import {styles} from './styles.js'

const viewTitle = 'Progress Tracking'
const viewTag = 'research-progress-overview'
const viewPath = '/plugin/research-progress/overview'
const defaultDepth = 5
const depths = Array.from({length: 15}, (_, index) => index + 1)
const detailedDepth = 7
const membersPerPage = 8
const beyondKnown = 'Beyond known parents'
const gapNames = {missing: 'Parent not recorded', unavailable: 'Details unavailable', review: 'Parent link needs review'}
const itemStates = {
  missing: {label: 'Missing', icon: mdiCloseCircleOutline},
  recorded: {label: 'Needs citation', icon: mdiTextBoxOutline},
  cited: {label: 'Cited', icon: mdiCheckCircleOutline},
  unavailable: {label: 'Details unavailable', icon: mdiHelpCircleOutline},
  review: {label: 'Needs review', icon: mdiAlertCircleOutline},
  excluded: {label: 'Does not apply', icon: mdiMinusCircleOutline},
}
const bandSymbols = {
  'Done': '✓', 'Vitals missing': '', 'Needs citation': '', 'Vitals cited': '',
  'Needs review': '!', 'Unresolved parent': '?',
}
const recordIcons = {person: mdiAccount, family: mdiAccountMultiple, event: mdiCalendar, citation: mdiBookmark, task: mdiFormatListChecks}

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

function nextStep(checklist, spouses) {
  const item = checklist.items.find(entry => entry.state === 'missing')
    ?? checklist.items.find(entry => entry.state === 'recorded')
    ?? checklist.items.find(entry => entry.review || entry.missingPlace || entry.proxy || ['review', 'unavailable'].includes(entry.state))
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
    const previous = changes.get('appState')
    const treeChanged = previous?.dbInfo?.database?.id !== this.appState?.dbInfo?.database?.id
    const permissionsChanged = previous?.permissions?.canViewPrivate !== this.appState?.permissions?.canViewPrivate
    const homeArrived = !this.rootId && !!this.appState?.settings?.homePerson
    if ((changes.has('active') && !this.active) ||
      (changes.has('appState') && (treeChanged || permissionsChanged || !this.appState?.apiGet))) {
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
      changes.has('active') || (changes.has('appState') && (treeChanged || permissionsChanged || homeArrived || !previous?.apiGet))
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

    if (reload || !this.result || this.rootId !== rootId || this.depth !== view.depth) {
      this.rootId = rootId
      this.depth = view.depth
      if (this.rootPerson?.gramps_id !== rootId) this.rootPerson = undefined
      if (!await this.load()) return
      if (!viewUrl() || window.location.href !== url.href || !this.active) return
    }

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
      if (selected) void this.select(selected, {writeHistory: false})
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

  async load() {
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
      }, this.rootId, this.depth, {allowLivingEstimate: this.appState.permissions?.canViewPrivate})
      if (this.request !== request) return false
      this.result = result
      this.rootPerson = result?.root
      if (!result) this.problem = 'No visible person matches that Gramps ID.'
      return Boolean(result)
    } catch {
      if (this.request === request) this.problem = 'The chart could not load. Try refreshing.'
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

  selectOverview(slot) {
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
  }

  async select(slot, {writeHistory = true} = {}) {
    this.claimPanel = undefined
    this.reviewStatuses = new Map()
    this.actionPanel = undefined
    this.personTasksPanel = undefined
    this.selected = slot
    if (writeHistory) this.writeView()
    this.completionProblem = undefined
    this.evidence = undefined
    this.spouses = undefined
    this.evidenceProblem = false
    if (!slot.person) return
    const {items} = this.result.checklists.get(slot.person.handle)
    const reviews = this.reviewStatuses
    const app = this.appState
    if (app.permissions?.canViewPrivate) {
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
        if (!notes.size || this.selected !== slot || this.appState !== app) return
        const load = async citation => {
          const key = citation ? citationReviewKey(event, family, citation) : record
          const target = await claimReviewTarget(event, family, alternatives, app.apiGet, citation)
          const saved = await loadAttachedClaimReview(app.apiGet, target, notes)
          if (saved && this.selected === slot && this.appState === app && !reviews.has(key)) {
            reviews.set(key, this.reviewStatus(saved, target))
            this.requestUpdate()
          }
        }
        await Promise.allSettled([load(), ...(event.citation_list ?? [])
          .filter(handle => this.result.citations.has(handle)).map(load)])
      }))
    }
    const [evidence, spouses] = await Promise.allSettled([
      loadEvidence(this.appState.apiGet, items, this.result.citations),
      loadSpouses(this.appState.apiGet, items),
    ])
    if (this.selected !== slot) return
    if (evidence.status === 'fulfilled') this.evidence = evidence.value
    else this.evidenceProblem = true
    if (spouses.status === 'fulfilled') this.spouses = spouses.value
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
    const preview = ['citation', 'event', 'family', 'person'].includes(type)
    return html`
      <button type="button" class="record-link" aria-label=${label} title=${label}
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
          if (held && event.detail !== 0) return
          this.dispatchEvent(new CustomEvent('nav', {
            detail: {path: `${type}/${encodeURIComponent(object.gramps_id)}`},
            bubbles: true,
            composed: true,
          }))
        }}>
        <grampsjs-icon .path=${recordIcons[type]} color="currentColor" aria-hidden="true"></grampsjs-icon>
      </button>
    `
  }

  render() {
    if (!this.active) return nothing
    return html`
      <main>
        <h1>${viewTitle}</h1>
        <div class="chart-toolbar">
          <form @submit=${event => {
            event.preventDefault()
            void this.restoreView({reload: true})
          }}>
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
            <button type="submit" ?disabled=${this.loading || !this.rootId}>${this.result ? 'Refresh chart' : 'Load chart'}</button>
          </form>
          ${this.result ? this.renderLegend(this.depth > detailedDepth) : nothing}
        </div>
        ${this.loading ? html`<p role="status">Loading ancestors…</p>` : nothing}
        ${this.problem ? html`<p role="alert">${this.problem}</p>` : nothing}
        ${this.result ? this.renderChart() : nothing}
        ${this.selected ? this.renderSelection() : nothing}
      </main>
    `
  }

  renderChart() {
    const {rows, checklists} = this.result
    const depth = rows.length - 1
    const positions = rows.slice(1).flat().filter(slot => slot.person)
    const people = new Map(positions.map(slot => [slot.person.handle, slot.person]))
    const documented = [...people.keys()].filter(handle => {
      const checklist = checklists.get(handle)
      return checklist.band === 'Vitals cited' && !checklist.needsReview
    }).length
    const done = [...people.values()].filter(isResearchDone).length
    const counts = html`
      <div class="counts">
        <span><strong>${positions.length.toLocaleString()} / ${(2 ** (depth + 1) - 2).toLocaleString()}</strong> ancestor positions identified</span>
        <span><strong>${documented.toLocaleString()} / ${people.size.toLocaleString()}</strong> ancestors with cited vitals and no review flags</span>
        ${done ? html`<span><strong>${done.toLocaleString()}</strong> marked done</span>` : nothing}
      </div>`
    if (depth > detailedDepth) return html`${counts}${this.renderDeepOverview(rows)}`

    const branchDepth = Math.min(depth, 2)
    const dense = depth > 5
    const minChartWidth = 2 ** depth * (dense ? 3 : 8) + 44
    const branches = rows[branchDepth].filter(slot => slot.person)
    const activeBranch = this.branchKey || branches[0]?.key || ''
    const branchSlots = rows.slice(activeBranch.length).map(row =>
      row.filter(slot => slot.key.startsWith(activeBranch))
    )

    return html`
      ${counts}
      <section class="pedigree-panel" aria-label="Pedigree overview">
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
    return isResearchDone(slot.person) ? 'Done' : this.result.checklists.get(slot.person.handle).band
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
                      ${Object.keys(bandSymbols).map(band => segment.counts.get(band) ? html`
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
    const checklist = this.result.checklists.get(slot.person?.handle)
    const name = slot.person ? personName(slot.person) : slot.reason || gapNames[slot.state]
    const done = isResearchDone(slot.person)
    const description = checklist
      ? [done && 'Done', checklist.band, checklist.needsReview && checklist.band !== 'Needs review' && 'Needs review'].filter(Boolean).join(' · ')
      : slot.child ? `For ${personName(slot.child)}` : ''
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

  renderSelection() {
    const {person, child, family, key, state, reason} = this.selected
    if (!person) return html`
      <section class="detail" aria-label="Parent link">
        <h2>${gapNames[state]}</h2>
        <p>${reason || (state === 'missing' ? 'Look for a record that names this parent.' : 'Review the available parent-family records.')}</p>
        ${this.link('person', child, 'Open child in Gramps')}
        ${this.link('family', family, 'Open family in Gramps')}
        ${state === 'missing' && child ? this.renderResearchAction(
          ['parent', child.handle, key.at(-1)],
          `Find birth ${key.endsWith('0') ? 'father' : 'mother'} of ${personName(child)}`,
        ) : nothing}
      </section>`
    const checklist = this.result.checklists.get(person.handle)
    const step = nextStep(checklist, this.spouses)
    const residences = this.residenceEvents(person)
    return html`
      <section class="detail" aria-label="Vital record checklist">
        <div class="detail-heading">
          <h2>${personName(person)}</h2>
          ${this.link('person', person, 'Open person in Gramps')}
          <div class="detail-actions">
            ${key && person.gramps_id && person.gramps_id !== this.rootId
              ? html`<button type="button" class="detail-action" @click=${() => this.setRoot(person)}>Set as root</button>`
              : nothing}
            ${this.canMarkDone ? html`
              <button type="button" class="detail-action completion-button" aria-pressed=${isResearchDone(person)}
                ?disabled=${this.completionWrite} @click=${() => this.toggleDone(person)}>
                ${isResearchDone(person) ? '✓ Done · Reopen' : 'Mark as done'}
              </button>
            ` : isResearchDone(person) ? html`<span class="done-label">✓ Done</span>` : nothing}
          </div>
        </div>
        ${this.completionProblem?.handle === person.handle
          ? html`<p role="alert">The research status could not be saved. Try again.</p>` : nothing}
        <p class="detail-summary">
          ${checklist.cited} of ${checklist.applicable} assessed vital events cited
          ${checklist.excluded ? html`<span> · ${checklist.excluded} excluded</span>` : nothing}
        </p>
        ${step ? html`<p><strong>Next step</strong> ${step}</p>` : nothing}
        ${this.evidenceProblem ? html`<p role="alert">Citation details could not load.</p>` : nothing}
        <ul class="checklist">${checklist.items.map(item => this.renderItem(item))}</ul>
        <div class="optional-research">
          ${residences.length ? html`
            <details class="residence-research">
              <summary class="research-disclosure"><grampsjs-icon .path=${mdiChevronRight} color="currentColor" aria-hidden="true"></grampsjs-icon>Residence claims <span class="event-subheading">(${residences.length})</span></summary>
              <ul class="residence-list">${residences.map(event => html`
                <li>
                  <span class="residence-claim">${this.renderReviewStatus(event)}
                    <span class="residence-claim-text">${this.renderEvent(event, 'Open residence in Gramps')}</span></span>
                  ${this.renderClaimReview(event)}
                </li>
              `)}</ul>
            </details>
          ` : nothing}
          ${this.renderPersonTasks(person)}
        </div>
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
      title=${outcome === 'stale' ? 'Evidence changed since this review was saved. Open the review to check it.' : description}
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

  renderEvent(event, linkLabel) {
    const date = event.profile?.date || event.date?.text
    const place = event.profile?.place_name
    return html`
      ${date || 'Date not recorded'} · ${place || (event.place
        ? 'Place details unavailable'
        : html`<strong>Place not recorded</strong>`)}
      ${this.link('event', event, linkLabel)}
    `
  }

  async openPersonTasks(person) {
    const panel = {app: this.appState, selected: this.selected}
    this.personTasksPanel = panel
    this.requestUpdate()
    try {
      panel.entries = await loadPersonTasks(panel.app.apiGet, person.handle)
    } catch (error) {
      panel.problem = error.message
    }
    this.requestUpdate()
  }

  renderPersonTasks(person) {
    if (!this.appState?.permissions?.canViewPrivate) return nothing
    const panel = this.personTasksPanel
    const expanded = panel?.app === this.appState && panel.selected === this.selected
    const toggle = html`<button type="button" class="research-disclosure"
      aria-expanded=${expanded} @click=${() => {
        if (!expanded) return this.openPersonTasks(person)
        this.personTasksPanel = undefined
        this.actionPanel = undefined
        this.requestUpdate()
      }}>
      <grampsjs-icon .path=${mdiChevronRight} color="currentColor" aria-hidden="true"></grampsjs-icon>
      Research tasks
    </button>`
    if (!expanded) return toggle
    if (panel.problem) return html`${toggle}<p role="alert">${panel.problem}
      <button type="button" class="detail-action" @click=${() => this.openPersonTasks(person)}>Retry</button>
    </p>`
    if (!panel.entries) return html`${toggle}<p role="status">Loading tasks…</p>`
    return html`${toggle}<section class="person-tasks" aria-label="Research tasks">
      <div class="person-task-toolbar">
        ${this.appState.permissions.canAdd ? html`
          <button type="button" class="detail-action icon-action" ?disabled=${Boolean(panel.draft)} @click=${() => {
            panel.draft = ['person-task', person.handle, crypto.randomUUID()]
            return this.openResearchAction(panel.draft, '')
          }}>
            <grampsjs-icon .path=${mdiFormatListChecks} color="currentColor" aria-hidden="true"></grampsjs-icon>
            Add research task
          </button>` : nothing}
      </div>
      ${panel.draft ? this.renderResearchAction(panel.draft, '') : nothing}
      <ul class="person-task-list">${panel.entries.map(({parts, title, status, source}) => html`
        <li class="person-task">
          <div class="person-task-heading">
            <strong>${title}</strong>
            <span class="task-status">${status}</span>
            ${this.link('task', source, 'Open task in Gramps')}
          </div>
          ${this.renderResearchAction(parts, title)}
        </li>`
      )}</ul>
    </section>`
  }

  async openResearchAction(parts, title) {
    this.claimPanel = undefined
    const panel = {app: this.appState, selected: this.selected, key: JSON.stringify(parts), parts}
    this.actionPanel = panel
    this.requestUpdate()
    try {
      const target = await researchActionTarget(parts, title)
      panel.saved = await loadResearchAction(panel.app.apiGet, target)
      panel.target = target
    } catch (error) {
      panel.problem = error.message
    }
    this.requestUpdate()
  }

  async submitResearchAction(submit, panel) {
    submit.preventDefault()
    const closeOnSave = shortcutSaves.has(submit.currentTarget)
    if (panel.busy) return
    const values = new FormData(submit.currentTarget)
    const title = panel.target.title || String(values.get('title') ?? '').trim()
    if (!title) return
    const scope = String(values.get('scope') ?? '').trim()
    const rationale = String(values.get('rationale') ?? '').trim()
    const outcome = String(values.get('outcome') ?? '')
    const status = submit.submitter?.value || panel.saved?.status || 'Open'
    if (!scope || !rationale || (status === 'Done' && !outcome)) {
      panel.problem = 'Enter the search scope and rationale, and choose an outcome before closing.'
      this.requestUpdate()
      return
    }
    const isActive = () => this.isConnected && this.active && this.appState === panel.app &&
      this.selected === panel.selected && this.actionPanel === panel
    panel.busy = true
    panel.problem = undefined
    this.requestUpdate()
    try {
      const person = panel.selected?.person ?? panel.selected?.child
      const subject = person ? {handle: person.handle, name: personName(person)} : undefined
      const saved = await saveResearchAction(panel.app, {...panel.target, title, person: subject}, {scope, rationale, outcome, status}, panel.saved, isActive)
      if (isActive()) {
        panel.saved = saved
        panel.target.title = saved.source.title
        const taskList = this.personTasksPanel
        if (taskList?.entries && panel.parts[0] === 'person-task') {
          const index = taskList.entries.findIndex(entry => JSON.stringify(entry.parts) === panel.key)
          const entry = {parts: panel.parts, title: saved.source.title, status: saved.status, source: saved.source}
          if (index < 0) taskList.entries.push(entry)
          else taskList.entries[index] = entry
          taskList.draft = undefined
        }
        const confirmed = saved?.status === status && saved.scope === scope &&
          saved.rationale === rationale && saved.outcome === outcome
        panel.notice = confirmed
          ? 'Research action saved.' : 'An existing action was found. Reopen it to see its saved details.'
        if (confirmed && closeOnSave) this.actionPanel = undefined
      }
    } catch (error) {
      panel.problem = error.message
    } finally {
      panel.busy = false
      this.requestUpdate()
    }
  }

  renderResearchAction(parts, title) {
    const app = this.appState
    if (!app?.permissions?.canViewPrivate) return nothing
    const panel = this.actionPanel
    if (panel?.key !== JSON.stringify(parts) || panel.app !== app || panel.selected !== this.selected) {
      return html`<div><button type="button" class="detail-action icon-action"
        @click=${() => this.openResearchAction(parts, title)}>
        <grampsjs-icon .path=${mdiFormatListChecks} color="currentColor" aria-hidden="true"></grampsjs-icon>
        ${parts[0] === 'person-task' && title ? 'Open task' : 'Add research task'}
      </button></div>`
    }
    const personTask = parts[0] === 'person-task'
    const saved = panel.saved
    const canWrite = saved ? app.permissions.canEdit && app.apiPut : app.permissions.canAdd && app.apiPost
    const close = html`<button type="button" class="detail-action" ?disabled=${panel.busy}
      @click=${() => {
        if (this.personTasksPanel?.draft === parts) this.personTasksPanel.draft = undefined
        this.actionPanel = undefined
        this.requestUpdate()
      }}>Close</button>`
    return html`
      <div class="research-editor">
        ${panel.problem ? html`<div role="alert">${panel.problem}</div>` : nothing}
        ${panel.notice ? html`<div role="status">${panel.notice}</div>` : nothing}
        ${panel.target && canWrite ? html`
          <form class=${personTask ? 'research-form person-task-form' : 'research-form'}
            @keydown=${saveFormOnShortcut} @submit=${submit => this.submitResearchAction(submit, panel)}>
            ${saved && !personTask ? html`<div>${saved.status} · ${this.link('task', saved.source, 'Open task in Gramps')}</div>` : nothing}
            ${!title ? html`<label>Task title <input name="title" required maxlength="200"></label>` : nothing}
            <label class="task-text-field">Search scope <textarea name="scope" required maxlength="4000" .value=${saved?.scope ?? ''}></textarea></label>
            <label class="task-text-field">Rationale <textarea name="rationale" required maxlength="4000" .value=${saved?.rationale ?? ''}></textarea></label>
            <label>Outcome
              <select name="outcome">
                ${['', 'Searched without finding a record', 'Series unavailable', 'Deferred', 'Record found'].map(outcome =>
                  html`<option value=${outcome} ?selected=${outcome === (saved?.outcome ?? '')}>${outcome || 'Pending'}</option>`)}
              </select>
            </label>
            <div class="research-form-actions">
              <button type="submit" class="detail-action" ?disabled=${panel.busy}>${personTask ? (saved ? 'Save changes' : 'Save task') : 'Save action'}</button>
              ${close}
              ${saved ? html`<button type="submit" class="detail-action secondary-submit"
                value=${saved.status === 'Done' ? 'Open' : 'Done'} ?disabled=${panel.busy}>
                ${saved.status === 'Done' ? (personTask ? 'Reopen task' : 'Reopen action') : (personTask ? 'Mark done' : 'Close action')}
              </button>` : nothing}
            </div>
          </form>` : saved ? html`
            ${personTask ? nothing : html`<div>${saved.status} · ${this.link('task', saved.source, 'Open task in Gramps')}</div>`}
            <div>${saved.scope}</div><div>${saved.rationale}</div><div>${saved.outcome}</div>
          ` : !panel.problem ? html`<div role="status">${panel.target ? 'No action recorded' : 'Loading action…'}</div>` : nothing}
        ${panel.target && canWrite ? nothing : close}
      </div>
    `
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
      if (closeOnSave) this.claimPanel = undefined
    } catch (error) {
      panel.problem = error.message
    } finally {
      panel.busy = false
      this.requestUpdate()
    }
  }

  renderClaimReview(event, family, alternatives = [], citation) {
    const app = this.appState
    if (!app?.permissions?.canViewPrivate) return nothing
    const record = family ?? event
    const key = citation ? citationReviewKey(event, family, citation) : record
    const canSave = this.canMarkDone && app.apiPost
    if (!canSave && !this.reviewStatuses?.has(key)) return nothing
    const panel = this.claimPanel
    if (panel?.event !== event || panel.family !== family || panel.citation !== citation || panel.selected !== this.selected || panel.app !== app) {
      if (citation) {
        if (this.reviewStatuses?.has(key)) return nothing
        return html`<button type="button" class="record-link" aria-label="Review citation" title="Review citation"
          @click=${() => this.openClaimReview(event, family, alternatives, citation)}>
          <grampsjs-icon .path=${mdiFileDocumentEditOutline} color="currentColor" aria-hidden="true"></grampsjs-icon>
        </button>`
      }
      return html`<button type="button" class="detail-action icon-action"
        @click=${() => this.openClaimReview(event, family, alternatives, citation)}>
        <grampsjs-icon .path=${mdiFileDocumentEditOutline} color="currentColor" aria-hidden="true"></grampsjs-icon>
        ${this.reviewStatuses?.has(key) ? 'Open review' : 'Review claim'}
      </button>`
    }
    const saved = panel.saved?.review
    const stale = saved && JSON.stringify(saved.basis) !== JSON.stringify(panel.target?.basis)
    const changes = stale ? describeReviewChanges(saved.snapshot, panel.target) : []
    const editing = canSave && panel.target && !panel.saved?.remapped
    const close = html`<button type="button" class="detail-action" ?disabled=${panel.busy}
      @click=${() => { this.claimPanel = undefined; this.requestUpdate() }}>Close</button>`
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
            <button type="submit" class="detail-action" ?disabled=${panel.busy}>Save review</button>
            ${close}
          </div>
        </form>` : !saved && !panel.problem ? html`<div role="status">${panel.target ? 'No review recorded' : 'Loading review…'}</div>` : nothing}
      ${editing ? nothing : close}
    </div>`
  }

  renderItem({label, event, state, family, spouseHandle, review, proxy, reason, alternatives}) {
    const status = itemStates[state]
    const reviewIcon = this.renderReviewStatus(event, family, alternatives)
    const actionRecord = family ?? this.selected?.person
    const spouse = this.spouses?.get(spouseHandle)
    const claimReview = event ? this.renderClaimReview(event, family, alternatives) : nothing
    const researchAction = actionRecord && ['missing', 'recorded'].includes(state) ? this.renderResearchAction(
      ['vital', family ? 'family' : 'person', actionRecord.handle, label, state === 'missing' ? 'record' : 'citation'],
      `${state === 'missing' ? 'Find record' : 'Find citation'} for ${label.toLowerCase()} · ${actionRecord.gramps_id}`,
    ) : nothing
    return html`
      <li class="checklist-item">
        <div class="event-label">
          <span class="event-label-heading">
            <strong>${label}</strong>
            ${reviewIcon}
            ${this.link('family', family, 'Open family in Gramps')}
          </span>
          ${spouse ? html`<div class="event-subheading">${personName(spouse)}</div>` : nothing}
        </div>
        <div class="event-evidence">
          ${event ? html`<div>${this.renderEvent(event, 'Open event in Gramps')}</div>` : nothing}
          ${reason ? html`<div>${reason}</div>` : nothing}
          ${proxy ? html`<div>${event.type} used as a proxy</div>` : nothing}
          ${review ? html`<div>Differing entries need review</div>` : nothing}
          ${alternatives?.length ? html`
            <ul class="evidence-list" aria-label="Alternate events">${alternatives.map(alternate => html`
              <li>${this.renderEvent(alternate, 'Open alternate event in Gramps')}
                ${family ? nothing : this.renderClaimReview(alternate, undefined, [event, ...alternatives.filter(entry => entry !== alternate)])}</li>
            `)}</ul>
          ` : nothing}
          ${event?.citation_list?.length ? html`
            <ul class="evidence-list" aria-label="Citations">${event.citation_list.map(handle => {
              const citation = this.evidence?.citations.get(handle)
              const source = this.evidence?.sources.get(citation?.source_handle)
              const marker = citation ? this.renderReviewStatus(event, family, [], handle) : nothing
              return html`<li class=${marker === nothing ? nothing : 'review-marked-citation'}>
                ${marker}
                ${citation ? html`${source?.title || 'Source details unavailable'}${citation.page ? html` · ${citation.page}` : nothing}
                  ${citation.media_list?.length ? html` · ${citation.media_list.length} media` : html`
                    <span class="citation-media-warning" role="img" aria-label="No media attached" title="No media attached">
                      <grampsjs-icon .path=${mdiImageOffOutline} color="currentColor" aria-hidden="true"></grampsjs-icon>
                    </span>
                  `}
                  ${this.link('citation', citation, 'Open citation')}
                  ${this.renderClaimReview(event, family, [], handle)}`
                  : this.evidence || this.evidenceProblem ? 'Citation details unavailable' : 'Loading citation…'}
              </li>`
            })}</ul>
          ` : nothing}
          ${claimReview !== nothing || researchAction !== nothing ? html`
            <div class="research-tools item-research">${claimReview}${researchAction}</div>
          ` : nothing}
        </div>
        <div class="claim-statuses"><span class="item-status" data-state=${state}>
          <grampsjs-icon .path=${status.icon} color="currentColor" aria-hidden="true"></grampsjs-icon>
          ${status.label}
        </span></div>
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
