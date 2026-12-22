import {css} from 'lit'

export const styles = css`
  :host {
    display: block;
    color: var(--md-sys-color-on-surface, #242c2a);
    font: 15px/1.4 system-ui, sans-serif;
  }
  main { max-width: 74rem; margin: auto; padding: clamp(1rem, 3vw, 2rem); }
  h1 { margin: 0 0 1rem; font-size: clamp(1.6rem, 3vw, 2.25rem); }
  h2 { margin: 0 0 .35rem; font-size: 1.3rem; }
  form, .summary, .counts, .legend { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; }
  form { align-items: end; margin-bottom: 1.5rem; }
  label { display: grid; gap: .25rem; font-weight: 600; }
  input, select, button { font: inherit; }
  input, select, form button {
    padding: .5rem .65rem;
    border: 1px solid var(--md-sys-color-outline, #66716c);
    border-radius: .35rem;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
  }
  form button { background: var(--md-sys-color-primary, #155f4b); color: var(--md-sys-color-on-primary, white); }
  button { cursor: pointer; }
  button:focus-visible, input:focus-visible, select:focus-visible, .chart-scroll:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 2px;
  }
  .summary { justify-content: space-between; }
  .toggle { display: flex; align-items: center; }
  .counts { margin-block: .65rem; }
  .chart-scroll { overflow: auto; }
  .chart {
    border: 1px solid var(--md-sys-color-outline, #66716c);
    background: var(--md-sys-color-surface-container, #edf0eb);
  }
  .generation { position: relative; height: 4rem; }
  .cell {
    position: absolute;
    height: 100%;
    display: grid;
    align-content: center;
    gap: .2rem;
    padding: .3rem;
    border: 1px solid #59625f;
    text-align: left;
    background: var(--status-bg, #efefed);
    color: #202825;
  }
  .cell[aria-pressed='true'] { box-shadow: inset 0 0 0 3px #273960; }
  .cell:focus-visible { z-index: 1; outline-offset: -3px; }
  .cell-name, .cell-status { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .cell-name { font-weight: 650; }
  .cell-status { font-size: .75rem; }
  [data-band='Vitals missing'] { --status-bg: #f7ddd0; }
  [data-band='Vitals recorded'] { --status-bg: #fbefb8; }
  [data-band='Vitals cited'] { --status-bg: #c7e1d2; }
  [data-band='Needs review'] { --status-bg: #e1e2f8; }
  [data-band='Unresolved parent'] { --status-bg: #e4e6e2; }
  .legend, .ancestor-list, .checklist { list-style: none; padding: 0; }
  .legend { gap: .35rem; }
  .legend li { padding: .12rem .45rem; background: var(--status-bg); color: #202825; border: 1px solid #9baba4; border-radius: .2rem; font-size: .78rem; }
  .ancestor-list .cell { position: static; width: 100%; height: auto; }
  .detail { margin-top: 1rem; padding: 1rem; border: 1px solid var(--md-sys-color-outline, #66716c); border-radius: .55rem; }
  .checklist > li { padding: .6rem 0; border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0); }
  .checklist p { margin: .3rem 0; }
  .link { padding: .2rem .35rem; border: 0; background: transparent; color: var(--md-sys-color-primary, #155f4b); text-decoration: underline; }
`
