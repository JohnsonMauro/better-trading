// Shared component styles for the injected UI, ported from the legacy Ember
// design system (app/pods/components/button + alert-message + contextual-menu).
// Injected into every BtElement shadow root (after the tokens) so buttons,
// alerts, and the ••• menu look identical across views without duplication.

export const componentsCss = `
/* Buttons — legacy Button component (gold / blue / red themes). */
.bt-btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid transparent;
  outline: none;
  font-family: var(--bt-font-primary);
  font-size: 13px;
  line-height: 1;
  color: var(--bt-white);
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.bt-btn svg { flex: none; }
.bt-btn:focus-visible { outline: 2px solid var(--bt-beige); outline-offset: 1px; }
.bt-btn--gold { border-color: var(--bt-gold-alt); background-color: var(--bt-gold); }
.bt-btn--gold:hover, .bt-btn--gold:focus-visible { background-color: #6f4508; }
.bt-btn--blue { border-color: var(--bt-blue-alt); background-color: var(--bt-blue); }
.bt-btn--blue:hover, .bt-btn--blue:focus-visible { background-color: #123b5f; }
.bt-btn--red { border-color: var(--bt-red-alt); background-color: var(--bt-red); }
.bt-btn--red:hover, .bt-btn--red:focus-visible { background-color: #6f0c0b; }
.bt-btn--full { width: 100%; }
.bt-btn[disabled] { opacity: 0.5; cursor: default; }
.bt-btn + .bt-btn { margin-left: 5px; }

/* Alerts — legacy AlertMessage (warning / success / alert). */
.bt-alert {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px;
  color: var(--bt-white);
}
.bt-alert--warning { border: 1px solid var(--bt-yellow-alt); background-color: var(--bt-yellow); }
.bt-alert--success { border: 1px solid var(--bt-green-alt); background-color: var(--bt-green); }
.bt-alert--alert { border: 1px solid var(--bt-red-alt); background-color: var(--bt-red); }

/* Contextual menu — legacy ContextualMenu (••• trigger + popup). */
.bt-menu { position: relative; display: inline-flex; }
.bt-menu-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 5px;
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font: inherit;
  cursor: pointer;
  transition: color 0.2s ease;
}
.bt-menu-trigger:hover, .bt-menu-trigger:focus-visible { color: var(--bt-white); outline: none; }
.bt-menu-list {
  display: none;
  position: absolute;
  z-index: 10000;
  top: 100%;
  right: 0;
  min-width: 200px;
  padding: 0;
  margin: 2px 0 0;
  list-style: none;
  border: 1px solid var(--bt-gray-alt);
  background-color: var(--bt-gray);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}
.bt-menu.is-open .bt-menu-list { display: block; }
.bt-menu-item {
  display: block;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  background: transparent;
  color: var(--bt-beige);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.bt-menu-item:hover, .bt-menu-item:focus-visible {
  background-color: var(--bt-blue);
  color: var(--bt-white);
  outline: none;
}
.bt-menu-item--danger { color: var(--bt-red-alt); }
`;
