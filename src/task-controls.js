import {html, nothing} from 'lit'
import {mdiAdjust, mdiCheckCircle, mdiChevronDoubleDown, mdiChevronDoubleUp, mdiMinusCircle, mdiRadioboxBlank, mdiTimelapse} from '@mdi/js'

const options = {
  status: [
    ['Open', 'Open', mdiRadioboxBlank, '#2674b9'],
    ['In Progress', 'In Progress', mdiTimelapse, '#a75309'],
    ['Blocked', 'Blocked', mdiMinusCircle, '#b83338'],
    ['Done', 'Done', mdiCheckCircle, '#287645'],
  ],
  priority: [
    ['', 'Set priority'],
    ['1', 'High', mdiChevronDoubleUp, '#b83338'],
    ['5', 'Medium', mdiAdjust, '#666'],
    ['9', 'Low', mdiChevronDoubleDown, '#287645'],
  ],
}

export function taskControl(name, value, {title, row, disabled, change} = {}) {
  const choices = options[name]
  const selected = choices.find(([key]) => key === value)
  const numeric = Number(value)
  const nativePriority = name === 'priority' && value && Number.isFinite(numeric)
    ? choices[numeric < 5 ? 1 : numeric === 5 ? 2 : 3] : undefined
  const [, label, icon, color] = selected ?? nativePriority ?? [value, value]
  const customizable = !row && !disabled && globalThis.CSS?.supports('appearance: base-select')
  const renderIcon = (path, tint) => path ? html`<grampsjs-icon path=${path} color=${tint} aria-hidden="true"></grampsjs-icon>` : nothing
  const caption = name === 'status' ? 'Status' : title ? 'Priority' : 'Priority (optional)'
  return html`<span class="task-control ${row ? 'task-pill' : ''}">
    ${customizable ? nothing : renderIcon(icon, color)}
    ${row || disabled ? label : nothing}
    ${disabled ? nothing : html`<select class=${customizable ? 'task-custom-select' : ''} name=${name} aria-label=${title ? `${caption} · ${title}` : caption}
      @change=${change ?? nothing}>
      ${customizable ? html`<button type="button"><selectedcontent></selectedcontent></button>` : nothing}
      ${(selected ? choices : [...choices, [value, label, icon, color]]).map(([key, text, path, tint]) => html`
        <option value=${key} .selected=${key === value}>${customizable ? renderIcon(path, tint) : nothing}${text}</option>`)}
    </select>`}
  </span>`
}
