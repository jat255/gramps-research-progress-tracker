import {LitElement, html, nothing} from 'lit'
import {loadEvidence, loadResearch} from './api.js'
import {styles} from './styles.js'

const viewTag = 'research-progress-overview'
const gapNames = {missing: 'Parent not recorded', unavailable: 'Details unavailable', review: 'Parent link needs review'}
const stateNames = {missing: 'Missing', recorded: 'Recorded', cited: 'Cited', unavailable: 'Details unavailable', review: 'Needs review', excluded: 'Does not apply'}

function personName(person) {
  return person.profile?.name_display || person.primary_name?.first_name || person.gramps_id
}

function nextStep(checklist) {
  const item = checklist.items.find(entry => entry.state === 'missing')
    ?? checklist.items.find(entry => entry.state === 'recorded')
    ?? checklist.items.find(entry => entry.review || entry.proxy || ['review', 'unavailable'].includes(entry.state))
  if (!item) return ''
  const fact = item.label.toLowerCase()
  if (item.state === 'missing') return `Look for a ${fact} record.`
  if (item.state === 'recorded') return `Find or attach a citation for ${fact}.`
  if (item.review) return `Review the differing ${fact} entries.`
  return `Review the available ${fact} evidence.`
}

class ResearchProgress extends LitElement {
  static styles = styles
  static properties = {
    appState: {attribute: false},
    active: {type: Boolean},
    rootId: {state: true},
    depth: {state: true},
    result: {state: true},
    loading: {state: true},
    problem: {state: true},
    focusKey: {state: true},
    selected: {state: true},
    evidence: {state: true},
    evidenceProblem: {state: true},
    listView: {state: true},
  }

  constructor() {
    super()
    this.rootId = ''
    this.depth = 5
    this.focusKey = ''
    this.listView = false
    this.refresh = () => {
      if (this.active && this.rootId) void this.load()
    }
  }

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('db:changed', this.refresh)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    window.removeEventListener('db:changed', this.refresh)
    this.result = undefined
    this.request = undefined
    this.selected = undefined
    this.evidence = undefined
  }

  updated(changes) {
    const previous = changes.get('appState')
    const treeChanged = previous?.dbInfo?.database?.id !== this.appState?.dbInfo?.database?.id
    const permissionsChanged = previous?.permissions?.canViewPrivate !== this.appState?.permissions?.canViewPrivate
    const homeArrived = !this.rootId && !!this.appState?.settings?.homePerson
    if (changes.has('appState') && (treeChanged || permissionsChanged)) {
      this.result = undefined
      this.request = undefined
      this.loading = false
      this.selected = undefined
      this.evidence = undefined
      this.rootId = this.appState?.settings?.homePerson ?? ''
    }
    if (this.active && this.appState?.apiGet && !this.result && !this.loading && (
      changes.has('active') || (changes.has('appState') && (treeChanged || permissionsChanged || homeArrived || !previous?.apiGet))
    )) {
      this.rootId ||= this.appState.settings?.homePerson ?? ''
      if (this.rootId) void this.load()
    }
  }

  async load() {
    if (!this.rootId || !this.appState?.apiGet) return
    const request = Symbol()
    this.request = request
    this.loading = true
    this.problem = ''
    this.selected = undefined
    this.evidence = undefined
    this.focusKey = ''
    this.result = undefined
    try {
      const result = await loadResearch(this.appState.apiGet, this.rootId, this.depth)
      if (this.request !== request) return
      this.result = result
      if (!result) this.problem = 'No visible person matches that Gramps ID.'
    } catch {
      if (this.request === request) this.problem = 'The chart could not load. Try refreshing.'
    } finally {
      if (this.request === request) this.loading = false
    }
  }

  async select(slot) {
    this.selected = slot
    this.evidence = undefined
    this.evidenceProblem = false
    if (!slot.person) return
    const {items} = this.result.checklists.get(slot.person.handle)
    try {
      const evidence = await loadEvidence(this.appState.apiGet, items)
      if (this.selected === slot) this.evidence = evidence
    } catch {
      if (this.selected === slot) this.evidenceProblem = true
    }
  }

  focus(key) {
    this.focusKey = key
    this.selected = undefined
    this.evidence = undefined
  }

  link(type, object, label) {
    if (!object?.gramps_id) return nothing
    return html`<button class="link" @click=${() => this.dispatchEvent(new CustomEvent('nav', {
      detail: {path: `${type}/${encodeURIComponent(object.gramps_id)}`},
      bubbles: true,
      composed: true,
    }))}>${label}</button>`
  }

  render() {
    if (!this.active) return nothing
    return html`
      <main>
        <h1>Research Progress</h1>
        <form @submit=${event => {
          event.preventDefault()
          this.rootId = String(new FormData(event.currentTarget).get('root') ?? '').trim()
          void this.load()
        }}>
          <label>Root person <input name="root" .value=${this.rootId} placeholder="Gramps ID" required></label>
          <label>Generations <select @change=${event => {
            this.depth = Number(event.target.value)
            if (this.rootId) void this.load()
          }}>
            ${[1, 2, 3, 4, 5, 6, 7].map(depth => html`<option .value=${String(depth)} ?selected=${this.depth === depth}>${depth}</option>`)}
          </select></label>
          <button type="submit" ?disabled=${this.loading}>${this.result ? 'Refresh chart' : 'Load chart'}</button>
        </form>
        ${this.loading ? html`<p role="status">Loading ancestors…</p>` : nothing}
        ${this.problem ? html`<p role="alert">${this.problem}</p>` : nothing}
        ${this.result ? this.renderChart() : nothing}
        ${this.selected ? this.renderSelection() : nothing}
      </main>
    `
  }

  renderChart() {
    const {rows, checklists} = this.result
    const ancestors = rows.slice(this.focusKey.length)
      .map(row => row.filter(slot => slot.key.startsWith(this.focusKey)))
    const positions = ancestors.slice(1).flat().filter(slot => slot.person)
    const maxPositions = 2 ** ancestors.length - 2
    const people = new Set(positions.map(slot => slot.person.handle))
    const documented = [...people].filter(handle => {
      const checklist = checklists.get(handle)
      return checklist.band === 'Vitals cited' && !checklist.needsReview
    }).length
    const breadcrumbs = rows.slice(0, this.focusKey.length + 1).map((row, index) =>
      row.find(slot => slot.key === this.focusKey.slice(0, index))
    )

    return html`
      <div class="summary">
        <nav aria-label="Focused branch">${breadcrumbs.map((slot, index) =>
          html`${index ? html`<span aria-hidden="true"> / </span>` : nothing}
            <button class="link" @click=${() => this.focus(slot.key)}
              aria-current=${slot.key === this.focusKey ? 'location' : nothing}>${personName(slot.person)}</button>`
        )}</nav>
        <label class="toggle"><input type="checkbox" .checked=${this.listView}
          @change=${event => { this.listView = event.target.checked }}> List view</label>
      </div>
      <div class="counts">
        <span><strong>${positions.length} / ${maxPositions}</strong> ancestor positions identified</span>
        <span><strong>${documented} / ${people.size}</strong> ancestors with cited vitals and no review flags</span>
      </div>
      ${this.listView ? html`
        <ul class="ancestor-list">${ancestors.flat().map(slot => html`<li>${this.cell(slot, true)}</li>`)}</ul>
      ` : html`
        <div class="chart-scroll" role="region" aria-label="Ancestor chart" tabindex="0">
          <div class="chart" style=${`min-width: ${Math.max(520, 2 ** (ancestors.length - 1) * 26)}px`}>
            ${ancestors.slice().reverse().map(row => html`<div class="generation">${row.map(slot => this.cell(slot, false))}</div>`)}
          </div>
        </div>
      `}
      <ul class="legend" aria-label="Status legend">
        ${['Vitals missing', 'Vitals recorded', 'Vitals cited', 'Needs review', 'Unresolved parent'].map(band =>
          html`<li data-band=${band}>${band}</li>`
        )}
      </ul>
    `
  }

  cell(slot, inList) {
    const checklist = this.result.checklists.get(slot.person?.handle)
    const name = slot.person ? personName(slot.person) : slot.reason || gapNames[slot.state]
    const description = checklist
      ? checklist.band + (checklist.needsReview && checklist.band !== 'Needs review' ? ' · Review' : '')
      : slot.child ? `For ${personName(slot.child)}` : ''
    const position = slot.key.slice(this.focusKey.length)
    const denominator = 2 ** position.length
    const left = (parseInt(position, 2) || 0) * 100 / denominator
    return html`<button type="button" class="cell" data-band=${checklist?.band ?? 'Unresolved parent'}
        aria-label=${`${name}. ${description}`} title=${`${name} · ${description}`}
        aria-pressed=${this.selected === slot ? 'true' : 'false'}
        style=${inList ? nothing : `left:${left}%;width:${100 / denominator}%`}
        @click=${() => this.select(slot)}>
      <span class="cell-name">${name}</span><span class="cell-status">${description}</span>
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
      </section>`
    const checklist = this.result.checklists.get(person.handle)
    const step = nextStep(checklist)
    return html`
      <section class="detail" aria-label="Vital record checklist">
        <h2>${personName(person)}</h2>
        ${this.link('person', person, 'Open person in Gramps')}
        ${key !== this.focusKey && key.length < this.depth
          ? html`<button class="link" @click=${() => this.focus(key)}>Focus on this branch</button>` : nothing}
        <p>${checklist.cited} of ${checklist.applicable} assessed vital events cited</p>
        ${step ? html`<p><strong>Next step</strong> ${step}</p>` : nothing}
        ${this.evidenceProblem ? html`<p role="alert">Citation details could not load.</p>` : nothing}
        <ul class="checklist">${checklist.items.map(item => this.renderItem(item))}</ul>
      </section>
    `
  }

  renderItem({label, event, state, family, review, proxy}) {
    const date = event?.profile?.date || event?.date?.text
    const place = event?.profile?.place_name
    return html`
      <li>
        <strong>${label}</strong> <span>${stateNames[state]}</span>
        ${proxy ? html`<span> · ${event.type} used as a proxy</span>` : nothing}
        ${review ? html`<span> · Differing entries need review</span>` : nothing}
        ${event ? html`<p>${date || 'Date not recorded'} · ${place || 'Place not available'}</p>` : nothing}
        ${this.link('event', event, 'Open event in Gramps')}
        ${this.link('family', family, 'Open family in Gramps')}
        ${event?.citation_list?.length ? html`
          <ul>${event.citation_list.map(handle => {
            const citation = this.evidence?.citations.get(handle)
            const source = this.evidence?.sources.get(citation?.source_handle)
            return html`<li>
              ${citation ? html`${source?.title || 'Source details unavailable'}${citation.page ? html` · ${citation.page}` : nothing}
                ${citation.media_list?.length ? html` · ${citation.media_list.length} media` : nothing}
                ${this.link('citation', citation, 'Open citation')}`
                : this.evidence || this.evidenceProblem ? 'Citation details unavailable' : 'Loading citation…'}
            </li>`
          })}</ul>
        ` : nothing}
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
    title: 'Research Progress',
    icon: 'M3 3H21V8H3M3 9H11.5V14H3M12.5 9H21V14H12.5M3 15H7V21H3M8 15H11.5V21H8M12.5 15H16V21H12.5M17 15H21V21H17Z',
  })
}
