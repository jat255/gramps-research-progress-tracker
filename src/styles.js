import {css} from 'lit'

export const styles = css`
  :host {
    display: block;
    --research-ink: var(--md-sys-color-on-surface, #242c2a);
    --research-tile: color-mix(in oklab, var(--research-surface), var(--research-ink) 7%);
    --research-active: color-mix(in oklab, var(--research-surface), var(--research-ink) 17%);
    --research-missing: #f2a8bc;
    --research-recorded: #f4d681;
    --research-cited: #8ed9c8;
    --research-review: #c8b7f2;
    --research-unresolved: #bdc9da;
    --research-surface: var(--md-sys-color-surface-container, #edf0eb);
    color: var(--md-sys-color-on-surface, #242c2a);
    font: 15px/1.4 system-ui, sans-serif;
  }
  main { max-width: 74rem; margin: auto; padding: clamp(1rem, 3vw, 2rem); }
  h1 { margin: 0 0 1rem; font-size: clamp(1.6rem, 3vw, 2.25rem); }
  h2 { margin: 0 0 .35rem; font-size: 1.3rem; }
  .chart-header, .chart-controls, form, .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .75rem 1.25rem;
  }
  .chart-header { justify-content: space-between; margin-bottom: 1rem; }
  .chart-header h1 { margin: 0; }
  .chart-controls, form { align-items: end; min-width: 0; }
  label, .root-picker { display: grid; gap: .25rem; font-weight: 600; }
  input, select, button { font: inherit; }
  input, select, form button, .root-control {
    padding: .5rem .65rem;
    border: 1px solid var(--md-sys-color-outline, #66716c);
    border-radius: .35rem;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
  }
  form button[type='submit'] { background: var(--md-sys-color-primary, #155f4b); color: var(--md-sys-color-on-primary, white); }
  .root-picker { min-width: 0; }
  .root-picker > grampsjs-form-select-object { position: absolute; }
  .root-control { display: flex; align-items: center; justify-content: space-between; gap: .75rem; text-align: start; }
  .root-control grampsjs-icon { width: 1em; height: 1em; flex: none; }
  button { cursor: pointer; }
  button:focus-visible, input:focus-visible, select:focus-visible, .chart-scroll:focus-visible, .branch-scroll:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 2px;
  }
  .pedigree-panel {
    margin-block: 1rem;
    padding: clamp(.65rem, 2vw, 1.15rem);
    border: 1px solid color-mix(in srgb, var(--research-ink) 12%, transparent);
    border-radius: .75rem;
    background: color-mix(in srgb, var(--md-sys-color-surface, #fff), var(--research-ink) 4%);
  }
  .chart-scroll, .branch-scroll { overflow-x: auto; }
  .chart { display: grid; grid-template-columns: minmax(0, 1fr); gap: .2rem; overflow: clip; }
  .chart-row { grid-column: 1; display: grid; grid-template-columns: 2.4rem minmax(0, 1fr); gap: .35rem; }
  .generation-label {
    align-self: center;
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .72rem;
    white-space: nowrap;
  }
  .chart-row .generation-label { text-align: end; }
  .chart-track {
    display: grid;
    gap: 2px;
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  }
  .chart[data-dense] .chart-track { column-gap: 1px; }
  .chart .cell.overview, .chart .cell.square {
    container-type: inline-size;
    overflow: clip;
  }
  .chart[data-dense] .cell.square { inline-size: 100%; min-block-size: 1rem; border-radius: .15rem; }
  @container (max-width: 1rem) {
    .chart[data-dense] .cell-marks { visibility: hidden; }
  }
  @container (min-width: 1rem) and (max-width: 1.4rem) {
    .chart[data-dense] .cell-marks:has(.review-mark) { gap: .05em; font-size: .8em; }
  }
  .deep-lines, .range-pages { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; }
  .deep-lines { margin-bottom: .6rem; }
  .deep-chart { display: grid; gap: 3px; }
  .deep-row {
    display: grid;
    grid-template-columns: 2.9rem minmax(0, 1fr) clamp(4.1rem, 9vw, 6rem);
    align-items: center;
    gap: .3rem;
  }
  .deep-row .generation-label, .deep-count { text-align: end; }
  .deep-row .chart-track { gap: 1px; }
  .deep-count, .range-summary, .range-pages {
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .75rem;
  }
  .deep-count { font-variant-numeric: tabular-nums; white-space: nowrap; font-size: .68rem; }
  .deep-segment {
    display: flex;
    min-width: 0;
    height: .95rem;
    padding: 0;
    border: 0;
    border-radius: .14rem;
    background: var(--status-bg, var(--research-tile));
    overflow: hidden;
  }
  .deep-segment > span { flex-basis: 0; min-width: 0; background: var(--status-bg); }
  .deep-segment[aria-pressed='true'], .deep-segment:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 0;
    z-index: 1;
  }
  [data-band='Beyond known parents'], [data-band='Vitals unassessed'] {
    --status-bg: var(--research-tile);
    --status-ink: var(--research-ink);
  }
  .range-summary { margin: 0 0 .5rem; }
  .range-members { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); gap: .3rem; }
  .range-pages { justify-content: flex-end; margin-top: .5rem; }
  .branch-button, .detail-action {
    min-width: 0;
    border: 1px solid var(--md-sys-color-outline, #66716c);
    border-radius: .35rem;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
    overflow-wrap: anywhere;
    padding: .2rem .4rem;
  }
  .branch-button { font-size: .78rem; }
  .branch-button[aria-pressed='true'] {
    background: var(--research-active);
    border-color: var(--research-active);
    font-weight: 700;
  }
  .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: .3rem;
    min-width: 0;
    padding: .2rem .35rem;
    border: 0;
    border-radius: .25rem;
    background: var(--status-bg, var(--research-tile));
    color: var(--status-ink, var(--md-sys-color-on-surface, #242c2a));
  }
  .cell[data-branch-tone='active'] { --status-strength: 92%; }
  .cell[data-branch-tone='muted']:not(:hover, :focus-visible, [aria-pressed='true']) { --status-strength: 73%; }
  .cell[data-band='Done'][data-branch-tone='active'] { --status-bg: #2b6b4c; }
  .cell[aria-pressed='true'] {
    box-shadow: inset 0 0 0 2px currentColor;
    z-index: 1;
  }
  :host([data-dark-theme]) .cell[aria-pressed='true'] {
    box-shadow: inset 0 0 0 2px #fafafa;
  }
  .cell:focus-visible { z-index: 2; outline-offset: 1px; }
  .cell-name { font-weight: 500; overflow-wrap: anywhere; min-width: 0; }
  .cell[aria-pressed='true'] :is(.cell-name, .overview-name) { font-weight: 800; }
  .cell-marks { display: flex; align-items: center; gap: .2rem; flex: none; }
  .status-symbol, .item-status grampsjs-icon {
    color: var(--status-color, currentColor);
  }
  .review-mark {
    padding-inline: .16em;
    border-radius: .15rem;
    background: var(--research-review);
    color: #382c54;
    font-weight: 800;
  }
  .cell.overview { min-height: 1.5rem; padding-inline: .12rem; font-size: .73rem; line-height: 1.12; }
  .overview-name { display: none; font-weight: 500; min-inline-size: 0; max-inline-size: 100%; text-align: center; }
  .overview-name > span {
    display: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cell.square:has(.overview-name) { flex-direction: column; }
  .cell.square .overview-name { padding-inline: .15rem; font-size: .68rem; line-height: 1.12; }
  @container (min-width: 3.5rem) {
    .overview-name, .overview-name .name-surname { display: block; }
  }
  @container (min-width: 4.9rem) {
    .overview-name .name-surname { display: none; }
    .overview-name .name-short { display: block; }
  }
  @container (min-width: 7.5rem) {
    .overview-name .name-short { display: none; }
    .overview-name .name-full { display: block; }
  }
  .cell.overview .cell-marks { gap: 0; }
  .cell.square {
    aspect-ratio: 1;
    padding: 0;
    font-size: clamp(.4rem, 1.2vw, .85rem);
    line-height: 1;
    container-type: inline-size;
  }
  .cell.square .cell-marks { font-size: min(1em, 75cqi); }
  .cell.square .cell-marks:has(.review-mark) { gap: .1em; font-size: min(1em, 55cqi); }
  .branch-path { display: flex; flex-wrap: wrap; gap: .35rem; align-items: center; margin-bottom: .55rem; }
  .cell.path { font-size: .78rem; }
  .branch-rows { display: grid; grid-template-columns: minmax(0, 1fr); gap: .45rem; }
  .branch-generation .chart-track { gap: 4px; }
  .branch-generation .generation-label { position: sticky; inset-inline-start: 0; }
  .branch-scroll .cell:focus-visible { outline-offset: -2px; }
  .cell.branch {
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-start;
    padding: .35rem;
    text-align: start;
  }
  .cell.branch { min-height: 3.25rem; font-size: .8rem; line-height: 1.2; }
  .cell.branch .cell-marks { justify-content: space-between; width: 100%; }
  .cell.branch .cell-name { margin-block-start: auto; }
  .detail-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: .35rem;
    margin-inline-start: auto;
  }
  .detail-actions:empty { display: none; }
  .completion-button[aria-pressed='true'], .done-label {
    background: #21563d;
    color: #f0fbf4;
  }
  .done-label { padding: .2rem .45rem; border-radius: .35rem; }
  [data-band], .item-status {
    --status-bg: color-mix(in srgb, var(--status-tone) var(--status-strength, 82%), var(--research-surface));
    --status-ink: #191d25;
    --status-color: var(--status-ink);
  }
  [data-band='Done'] {
    --status-bg: #21563d;
    --status-ink: #f0fbf4;
    --status-color: var(--status-ink);
  }
  [data-band='Vitals missing'], .item-status[data-state='missing'] { --status-tone: var(--research-missing); }
  [data-band='Needs citation'], .item-status[data-state='recorded'] { --status-tone: var(--research-recorded); }
  [data-band='Vitals cited'], .item-status[data-state='cited'] { --status-tone: var(--research-cited); }
  [data-band='Needs review'], .item-status[data-state='review'] { --status-tone: var(--research-review); }
  [data-band='Unresolved parent'], .item-status[data-state='excluded'], .item-status[data-state='unavailable'] {
    --status-tone: var(--research-unresolved);
  }
  .legend, .checklist { list-style: none; padding: 0; }
  .legend { gap: .35rem; }
  .legend li { padding: .12rem .45rem; background: var(--status-bg, var(--research-tile)); color: var(--status-ink, var(--research-ink)); border-radius: .2rem; font-size: .78rem; }
  .legend li[data-band='Beyond known parents'] { color: var(--research-ink); }
  .detail {
    margin-top: .75rem;
    padding: .75rem;
    border-radius: .65rem;
    background: var(--research-surface);
  }
  .detail-heading { display: flex; align-items: center; flex-wrap: wrap; gap: .15rem; }
  .detail-heading h2 { margin: 0; font-size: 1.1rem; }
  .detail p { margin: .25rem 0; }
  .detail-summary, .event-evidence { color: var(--md-sys-color-on-surface-variant, #4f5a56); }
  .detail-summary { font-size: .82rem; }
  .checklist { margin: .4rem 0 0; }
  .checklist-item {
    display: grid;
    grid-template-columns: minmax(min-content, 8.5rem) minmax(0, 1fr) auto;
    align-items: start;
    gap: .35rem .65rem;
    padding-block: .35rem;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
    font-size: .85rem;
    line-height: 1.35;
  }
  .event-label, .event-evidence { overflow-wrap: anywhere; }
  .event-facts { display: flex; flex-wrap: wrap; align-items: center; gap: .2rem; }
  .event-label-heading { display: inline-flex; align-items: center; gap: .25em; white-space: nowrap; }
  .event-subheading {
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .78rem;
  }
  .item-research {
    margin-top: .25rem;
    font-size: .78rem;
  }
  .research-disclosure {
    display: inline-flex;
    align-items: center;
    gap: .4em;
    width: fit-content;
    padding: .22rem .4rem .22rem .2rem;
    border: 0;
    border-radius: .3rem;
    background: transparent;
    color: var(--md-sys-color-on-surface, #242c2a);
    font-weight: 550;
    text-align: start;
    cursor: pointer;
    list-style: none;
  }
  .research-disclosure::-webkit-details-marker { display: none; }
  .research-disclosure grampsjs-icon {
    flex: none;
    width: 1.05em;
    height: 1.05em;
    color: var(--md-sys-color-primary, #155f4b);
  }
  details[open] > .research-disclosure > .residence-disclosure-icon,
  .research-disclosure[aria-expanded="true"] grampsjs-icon { transform: rotate(90deg); }
  .research-disclosure:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  .research-disclosure:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 2px;
  }
  .research-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: .4rem .65rem;
    margin: .4rem 0 .2rem;
  }
  .icon-action { display: inline-flex; align-items: center; gap: .35em; }
  .icon-action grampsjs-icon { width: 1em; height: 1em; flex: none; }
  .research-tools:has(> .research-editor) > :not(.research-editor) { display: none; }
  .research-editor { width: min(100%, 28rem); min-width: 0; }
  .optional-research {
    display: grid;
    gap: .6rem;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
    margin-top: .35rem;
    padding-top: .55rem;
    font-size: .85rem;
  }
  .optional-research:empty { display: none; }
  .person-task-list { list-style: none; padding: 0; margin: .25rem 0; }
  .residence-list {
    list-style: none;
    padding: 0;
    margin: .35rem 0 .65rem;
    border: 1px solid var(--md-sys-color-outline-variant, #ddd5c9);
    border-radius: 8px;
  }
  .residence-list > li { padding: .22rem .6rem; }
  .residence-list > li + li {
    border-block-start: 1px solid color-mix(in srgb, var(--md-sys-color-outline-variant, #ddd5c9) 55%, transparent);
  }
  .residence-claim {
    display: grid;
    grid-template-columns: minmax(8rem, 24%) minmax(0, 1fr) auto;
    align-items: center;
    gap: .5rem;
  }
  .residence-date { font-weight: 600; }
  .residence-place { overflow-wrap: anywhere; }
  .residence-actions {
    display: grid;
    grid-template-columns: 28px 28px 32px;
    align-items: center;
    justify-items: center;
  }
  .residence-review { display: grid; place-items: center; }
  .residence-review .claim-status { margin: 0; }
  .residence-list > li > .event-tasks { margin-inline-start: .25rem; }
  @media (max-width: 520px) {
    .residence-claim {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: .05rem .45rem;
    }
    .residence-place { grid-column: 1; grid-row: 2; }
    .residence-actions { grid-column: 2; grid-row: 1 / span 2; }
  }
  .research-form {
    display: grid;
    gap: .5rem;
    margin-block: .5rem;
  }
  .research-form label {
    display: grid;
    gap: .2rem;
  }
  .research-form select, .research-form textarea {
    box-sizing: border-box;
    width: 100%;
    padding: .4rem;
    font: inherit;
    color: var(--md-sys-color-on-surface, #202422);
    background: var(--md-sys-color-surface, #fff);
    border: 1px solid var(--md-sys-color-outline, #747b76);
    border-radius: .25rem;
  }
  .research-form input, .research-form textarea, .research-form select { font-weight: normal; }
  .research-form textarea {
    min-height: 3.5rem;
    resize: vertical;
  }
  .research-form .detail-action { justify-self: start; }
  .research-form-actions { display: flex; flex-wrap: wrap; gap: .4rem; }
  .evidence-list { margin: .1rem 0 0; padding-inline-start: .85rem; }
  .citation-media-warning, .claim-status {
    display: inline-grid;
    place-items: center;
    vertical-align: -.14em;
    width: 1em;
    height: 1em;
    border-radius: 50%;
  }
  .citation-media-warning {
    margin-inline-start: .25em;
    background: var(--research-recorded);
    color: #574214;
  }
  .citation-media-warning grampsjs-icon, .claim-status grampsjs-icon { width: .65em; height: .65em; }
  .claim-statuses { display: grid; justify-items: end; gap: .25rem; }
  .claim-status {
    margin-inline-end: .3em;
    border: 0;
    padding: 0;
    font: inherit;
    cursor: pointer;
    color: var(--review-ink, #39414a);
    background: var(--review-fill, #c4c9cf);
  }
  .claim-status[data-outcome="verified"] { --review-fill: #a3cfb1; --review-ink: #204c32; }
  .claim-status[data-outcome="contradicted"] { --review-fill: #efba89; --review-ink: #623511; }
  .claim-status:not([data-outcome="verified"]):not([data-outcome="contradicted"]) grampsjs-icon {
    width: .58em;
    height: .58em;
  }
  .claim-status:hover:not(:disabled), .claim-status[aria-expanded="true"] {
    background: color-mix(in srgb, var(--review-fill, #c4c9cf) 87%, currentColor);
  }
  .review-metadata { font-size: .85em; color: var(--md-sys-color-on-surface-variant, currentColor); }
  .claim-review-editor { display: grid; gap: .65rem; }
  .claim-review-editor .research-form { margin-block: 0; }
  .review-evidence-warning {
    display: grid;
    gap: .25rem;
    padding: .55rem .7rem;
    border-radius: .25rem;
    background: color-mix(in srgb, var(--research-recorded) 12%, transparent);
  }
  .saved-review-summary {
    padding-block-end: .5rem;
    border-bottom: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
  }
  .saved-review-summary .review-metadata { margin-block-start: .25rem; }
  .event-label-heading > .claim-status { margin-inline: 6px 0; flex: none; }
  .citation-list { list-style: none; margin: .35rem 0; padding: 0; }
  .citation-row {
    display: grid;
    grid-template-columns: 1.4em minmax(0, 1fr) minmax(4.8em, auto);
    align-items: start;
    gap: .45em;
    padding-block: .4em;
  }
  .citation-row + .citation-row { border-block-start: 1px solid color-mix(in srgb, var(--md-sys-color-outline-variant, #ddd5c9) 55%, transparent); }
  .citation-marker { display: grid; place-items: center; min-height: 1.5em; }
  .citation-marker .claim-status { margin: 0; }
  .citation-marker .record-link { width: 1.4em; height: 1.5em; }
  .citation-text { display: grid; gap: .12em; overflow-wrap: anywhere; }
  .citation-locator, .citation-media-count {
    font-size: .85em;
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
  }
  .citation-actions { display: flex; align-items: center; justify-content: flex-end; gap: .3em; }
  .citation-actions .record-link { height: 1.5em; }
  .item-status {
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    gap: .2rem;
    border-radius: .25rem;
    padding: .1rem .3rem;
    background: var(--status-bg, var(--research-tile));
    color: var(--status-ink, var(--research-ink));
    font-size: .75rem;
  }
  .item-status grampsjs-icon { width: .95rem; height: .95rem; flex: none; }
  @media (max-width: 520px) {
    .checklist-item { grid-template-columns: minmax(0, 1fr) auto; gap: .15rem .5rem; }
    .event-evidence { grid-column: 1 / -1; grid-row: 2; }
    .claim-statuses { grid-column: 2; grid-row: 1; }
  }
  .record-link {
    display: inline-grid;
    place-items: center;
    vertical-align: middle;
    width: 28px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--md-sys-color-primary, #155f4b);
  }
  a.record-link { text-decoration: none; }
  .record-link:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
  .record-link grampsjs-icon { width: 16px; height: 16px; }
  .chart-controls :is(.root-control, select) { box-sizing: border-box; block-size: 2.55rem; }
  .pedigree-card-actions { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-block-end: .75rem; }
  .pedigree-card-actions h2 { margin: 0; }
  .pedigree-panel.branch > h2 { margin-block-end: .75rem; }

  .task-summary-header, .task-row, .task-field-pair {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .35rem .6rem;
  }
  .task-summary-header { justify-content: space-between; }
  .person-tasks { padding-inline-start: .85rem; }
  .person-tasks > .person-task-list, .person-tasks details > .person-task-list { padding-inline-start: .75rem; }
  .person-tasks strong, .task-editor label { font-size: .85em; font-weight: 600; }
  .task-row { padding-block: .12rem; }
  .task-row > button { overflow-wrap: anywhere; text-align: start; padding-inline: .25rem; }
  .task-control { display: inline-flex; align-items: center; gap: .25rem; min-width: 0; }
  .task-control grampsjs-icon { width: 16px; height: 16px; }
  .task-pill {
    position: relative;
    border: 1px solid var(--md-sys-color-outline-variant, #d5dedf);
    border-radius: 1rem;
    padding: .15rem .45rem;
    background: color-mix(in srgb, currentColor 7%, transparent);
    font-size: .85em;
  }
  .task-pill:hover { background: color-mix(in srgb, currentColor 13%, transparent); }
  .task-pill select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .task-control:focus-within { outline: 2px solid currentColor; outline-offset: 2px; }
  .task-custom-select, .task-custom-select::picker(select) { appearance: base-select; }
  .task-custom-select option, .task-custom-select selectedcontent {
    display: flex;
    align-items: center;
    gap: .35rem;
  }
  .task-custom-select option:hover, .task-custom-select option:checked {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  .task-editor label { gap: .35rem; }
  .task-editor select, .task-editor textarea, .task-editor input { font-size: 1rem; font-weight: 400; }
  .task-editor dd { margin: .25rem 0 .75rem; white-space: pre-wrap; overflow-wrap: anywhere; }
  .task-editor dt { font-weight: 600; }

  .task-dialog {
    box-sizing: border-box;
    width: min(92vw, 490px);
    max-height: 90dvh;
    padding: 18px;
    overflow: auto;
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 14px;
    background: var(--md-sys-color-surface, #fff);
    color: var(--md-sys-color-on-surface, #28251f);
    font-size: 15px;
    line-height: 1.5;
  }
  .task-dialog::backdrop { background: #0006; }
  .task-dialog-header, .task-dialog .research-form-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .task-dialog-header small { color: var(--md-sys-color-on-surface-variant, #665f55); }
  .task-dialog-header button, .task-dialog .detail-action {
    font: inherit;
    padding: 5px 10px;
    color: inherit;
    background: transparent;
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 8px;
    cursor: pointer;
  }
  .task-dialog h2 { margin: 0; font-size: 19px; }
  .task-dialog .research-form { gap: 10px; margin: 10px 0 0; }
  .task-dialog label { display: grid; gap: 4px; font-size: 12px; line-height: 1.5; }
  .task-dialog :is(input, textarea, select) {
    box-sizing: border-box;
    display: block;
    width: 100%;
    min-width: 0;
    padding: 6px 8px;
    color: var(--md-sys-color-on-surface, #28251f);
    background-color: var(--md-sys-color-surface, #fff);
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 6px;
    font-weight: 400;
    font-family: inherit;
    font-size: 15px;
    line-height: 1.5;
  }
  .task-dialog textarea { min-height: 54px; }
  .task-dialog select {
    appearance: none;
    padding-inline-end: 28px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23665f55' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 8px center;
    background-size: 16px;
  }
  .task-dialog .task-custom-select, .task-custom-select::picker(select) { appearance: base-select; }
  .task-dialog .task-custom-select::picker-icon { display: none; }
  .task-custom-select::picker(select) {
    margin-top: 3px;
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 8px;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
    padding: 3px;
    box-shadow: 0 4px 14px #0002;
  }
  .task-custom-select option { min-height: 32px; padding: 4px 8px; }
  .task-dialog .task-control { position: relative; }
  .task-dialog .task-control > grampsjs-icon {
    position: absolute;
    inset-inline-start: 8px;
    pointer-events: none;
  }
  .task-dialog .task-control > grampsjs-icon + select { padding-inline-start: 29px; }
  .task-dialog .task-field-pair { align-items: flex-end; gap: 12px; }
  .task-dialog .task-field-pair label { min-width: min(135px, 100%); }
  .task-editor > .task-field-pair { margin-block: 10px; }
  .task-dialog .task-primary {
    background: var(--md-sys-color-primary, #594538);
    color: var(--md-sys-color-on-primary, #fff);
    border-color: transparent;
  }
  .checklist-item .claim-statuses { display: flex; align-items: center; align-self: start; gap: 7px; }
  .event-task-add {
    display: inline-grid;
    place-items: center;
    inline-size: 32px;
    block-size: 28px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--md-sys-color-on-surface-variant, #665f55);
    cursor: pointer;
  }
  .event-task-add:is(:hover, :focus-visible) { background: color-mix(in srgb, currentColor 10%, transparent); }
  .add-task-icon { width: 18px; height: 18px; }
  .event-tasks, .event-citations { margin-block: .35rem; }
  .event-tasks .person-task-list, .event-citations .citation-list { margin-inline-start: .85rem; border-inline-start: 2px solid var(--md-sys-color-outline-variant, #ddd5c9); padding-inline-start: 10px; }
  .task-row > button {
    border: 0;
    background: transparent;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .task-disclosure-icon {
    width: 7px;
    height: 7px;
    margin-inline: auto 5px;
    border: solid currentColor;
    border-width: 0 1px 1px 0;
    transform: rotate(45deg);
  }
  .task-summary-toggle[aria-expanded="true"] .task-disclosure-icon,
  .person-tasks details[open] .task-disclosure-icon { transform: rotate(225deg); }
  .task-summary-toggle { flex: 1; }
  .person-tasks details summary { width: 100%; }
  .task-native-link {
    font: inherit;
    color: inherit;
    text-decoration: underline;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
  }
  .task-count { border-radius: 20px; padding: 2px 7px; font-size: .8em; background: color-mix(in srgb, currentColor 8%, transparent); }
  .person-tasks details { margin-top: 9px; border-top: 1px solid var(--md-sys-color-outline-variant, #ddd5c9); }
  @media (forced-colors: active) {
    .task-dialog select, .task-dialog .task-custom-select { appearance: auto; background-image: none; }
  }

  #selected-checklist { scroll-margin-block-start: 5rem; }
  #selected-checklist:focus { outline: none; }
  .next-step {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .25rem .65rem;
    background: color-mix(in srgb, var(--md-sys-color-primary, #594538) 7%, transparent);
    border-radius: 4px;
    padding: .35rem .6rem;
    margin-block: .55rem;
  }
  .next-step p { margin: 0; }
  .next-step-label {
    border-radius: 999px;
    padding: .12rem .5rem;
    background: var(--md-sys-color-secondary-container, #e9e1d8);
    color: var(--md-sys-color-on-secondary-container, #33291f);
    font-size: .8em;
    white-space: nowrap;
  }
  .next-step-actions { display: flex; gap: .25rem; }
  .detail-summary { font-weight: 600; }
  .task-additional-fields > label, .task-additional-fields > .task-field-pair { margin-block: .5rem; }
  .event-disclosure {
    display: inline-flex;
    align-items: center;
    gap: .4em;
    border-radius: 5px;
    padding: .15em .35em .15em 0;
    list-style: none;
    font-size: .85em;
    font-weight: 600;
    cursor: pointer;
  }
  .event-disclosure::-webkit-details-marker { display: none; }
  .event-disclosure:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
  .event-disclosure grampsjs-icon { width: 16px; height: 16px; }
  .event-disclosure-chevron { color: var(--md-sys-color-primary, #594538); }
  details[open] > .event-disclosure .event-disclosure-chevron { transform: rotate(90deg); }
  .claim-status, .review-trigger { position: relative; }
  .claim-status::after, .review-trigger::after {
    content: '';
    position: absolute;
    inset: 50% auto auto 50%;
    width: max(100%, 24px);
    height: max(100%, 24px);
    transform: translate(-50%, -50%);
  }
  @media (max-width: 520px) {
    .branch-rows { min-width: 0 !important; }
    .branch-generation .chart-track { display: flex; flex-direction: column; }
    .branch-generation .generation-label { position: static; }
    .branch-generation .cell { width: 100%; }
    .checklist-item .claim-statuses { flex-wrap: wrap; justify-content: flex-end; }
  }
`
