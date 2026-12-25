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
  .chart-toolbar, form, .counts, .legend { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; }
  .chart-toolbar { align-items: end; margin-bottom: 1.5rem; }
  form { align-items: end; min-width: 0; }
  .chart-toolbar .legend {
    flex: 1 1 19rem;
    justify-content: flex-end;
    margin-block: 0;
  }
  @media (max-width: 730px) {
    .chart-toolbar .legend { justify-content: flex-start; }
  }
  label, .root-picker { display: grid; gap: .25rem; font-weight: 600; }
  input, select, button { font: inherit; }
  input, select, form button {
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
  .counts { margin-block: .65rem; }
  .pedigree-panel {
    margin-block: .75rem;
    padding: clamp(.5rem, 2vw, 1rem);
    border-radius: .65rem;
    background: var(--research-surface);
  }
  .chart-scroll, .branch-scroll { overflow-x: auto; }
  .chart { display: grid; grid-template-columns: minmax(0, 1fr); gap: .2rem; }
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
  .chart .cell.overview, .chart .cell.square { container-type: inline-size; }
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
  [data-band='Beyond known parents'] {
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
    box-shadow: inset 0 0 0 2px var(--research-ink), inset 0 0 0 3px currentColor;
    z-index: 1;
  }
  :host([data-dark-theme]) .cell[aria-pressed='true'] {
    box-shadow: inset 0 0 0 3px #fafafa;
  }
  .cell:focus-visible { z-index: 2; outline-offset: 1px; }
  .cell-name { font-weight: 650; overflow-wrap: anywhere; min-width: 0; }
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
  .overview-name { display: none; max-inline-size: 100%; text-align: center; }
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
  details[open] > .research-disclosure grampsjs-icon,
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
  .person-tasks { container-type: inline-size; }
  .person-tasks .research-editor { width: 100%; }
  @container (min-width: 38rem) {
    .person-task-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .person-task-form > :not(.task-text-field) { grid-column: 1 / -1; }
    .person-task-form label:has(select) { max-width: 22rem; }
  }
  .person-task-toolbar { display: flex; justify-content: flex-start; }
  .person-task-list { list-style: none; padding: 0; margin: .5rem 0 0; }
  .person-task {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: .35rem .75rem;
    padding: .5rem 0;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
  }
  .person-task-heading { display: flex; align-items: center; flex-wrap: wrap; gap: .4rem; min-width: 0; }
  .person-task-heading strong { overflow-wrap: anywhere; }
  .task-status {
    border-radius: .25rem;
    padding: .1rem .35rem;
    background: color-mix(in srgb, currentColor 9%, transparent);
    font-size: .75rem;
  }
  .person-task > .research-editor { grid-column: 1 / -1; }
  .research-form button.secondary-submit[type='submit'] {
    background: transparent;
    color: var(--md-sys-color-on-surface, #242c2a);
  }
  .residence-list {
    list-style: none;
    padding: 0;
    margin: .4rem 0 0;
  }
  .residence-list li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .4rem .65rem;
    padding: .35rem 0;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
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
  .residence-claim {
    display: inline-grid;
    grid-template-columns: 1em minmax(0, 1fr);
    align-items: center;
    column-gap: .35em;
  }
  .residence-claim > .claim-status {
    grid-column: 1;
    grid-row: 1;
    margin: 0;
    /* Align with the visible date characters, which sit above the row center. */
    transform: translateY(-.1em);
  }
  .residence-claim-text { grid-column: 2; grid-row: 1; }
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
  .event-label-heading > .claim-status { margin-inline-end: 0; flex: none; }
  .review-marked-citation { list-style: none; }
  .review-marked-citation > .claim-status {
    margin-inline-start: -1.18em;
    margin-inline-end: .18em;
  }
  .residence-list > li > .research-editor { flex: 0 0 100%; }
  .item-status {
    display: inline-flex;
    align-items: center;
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
  .record-link:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
  .record-link grampsjs-icon { width: 16px; height: 16px; }
`
