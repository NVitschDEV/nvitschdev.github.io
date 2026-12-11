import React from 'react';
import { useFormState, useWatch, get, useFormContext } from 'react-hook-form';

const Logo = () => (React.createElement("svg", { className: "rhf-dt-logo", viewBox: "0 0 150 150", fill: "none", "aria-hidden": "true", focusable: "false" },
    React.createElement("rect", { x: "1", y: "1", width: "148", height: "148", rx: "35", fill: "#FFFFFF" }),
    React.createElement("rect", { x: "10", y: "10", width: "130", height: "130", rx: "27", fill: "#EC5990" }),
    React.createElement("rect", { x: "36", y: "43", width: "78", height: "78", rx: "13", stroke: "#FFFFFF", strokeWidth: "5.5" }),
    React.createElement("path", { d: "M63 44v-3a12 12 0 0 1 24 0v3h5v8a7 7 0 0 1-7 7H65a7 7 0 0 1-7-7v-8h5Z", fill: "#EC5990", stroke: "#FFFFFF", strokeWidth: "5.5", strokeLinejoin: "round" }),
    React.createElement("path", { d: "M52 79h17m12 0h17M52 100h17m12 0h17", stroke: "#FFFFFF", strokeWidth: "5.5", strokeLinecap: "round" })));

const FORM_STATE = [
    'isValid',
    'isDirty',
    'isSubmitted',
    'isSubmitSuccessful',
    'isSubmitting',
    'isValidating',
    'isLoading',
    'submitCount',
];
const stringify = (value) => {
    try {
        return typeof value === 'object' || typeof value === 'string'
            ? JSON.stringify(value, null, 2)
            : String(value);
    }
    catch (_a) {
        return String(value);
    }
};
const Row = ({ label, children, }) => (React.createElement(React.Fragment, null,
    React.createElement("dt", null, label),
    React.createElement("dd", null, children)));
const Value = ({ value }) => (React.createElement("code", { "data-type": typeof value }, stringify(value)));
const Chip = ({ on, children }) => (React.createElement("span", { className: "rhf-dt-chip", "data-on": on || undefined }, children));
function Field({ name, control, value, error, touched, dirty, expanded, }) {
    const ref = get(control._fields, `${name}._f.ref`);
    return (React.createElement("details", { className: "rhf-dt-field", open: expanded, "data-error": error ? true : undefined },
        React.createElement("summary", null,
            React.createElement("span", { className: "rhf-dt-name", title: name }, name),
            React.createElement("span", { className: "rhf-dt-tag" }, (ref === null || ref === void 0 ? void 0 : ref.type) || 'custom')),
        React.createElement("dl", null,
            React.createElement(Row, { label: "Value" },
                React.createElement(Value, { value: value })),
            error && React.createElement(Row, { label: "Error" }, error.type),
            (error === null || error === void 0 ? void 0 : error.message) && React.createElement(Row, { label: "Message" }, String(error.message))),
        React.createElement("div", { className: "rhf-dt-chips" },
            React.createElement(Chip, { on: touched }, "touched"),
            React.createElement(Chip, { on: dirty }, "dirty"),
            typeof (ref === null || ref === void 0 ? void 0 : ref.scrollIntoView) === 'function' && (React.createElement("button", { type: "button", className: "rhf-dt-link", onClick: () => ref.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, "Scroll into view")))));
}
function Panel({ control, open, expanded, style, closeRef, onClose, onExpand, }) {
    const formState = useFormState({ control, disabled: !open });
    const values = useWatch({ control, disabled: !open });
    const [filter, setFilter] = React.useState('');
    const [, refresh] = React.useReducer((count) => count + 1, 0);
    const names = [...control._names.mount].filter((name) => name.toLowerCase().includes(filter.toLowerCase()));
    return (React.createElement("aside", { className: "rhf-dt-panel", "data-open": open || undefined, "aria-label": "React Hook Form DevTools", style: style },
        React.createElement("header", { className: "rhf-dt-header" },
            React.createElement(Logo, null),
            React.createElement("div", { className: "rhf-dt-title" },
                React.createElement("strong", null, "React Hook Form"),
                React.createElement("span", { className: "rhf-dt-status", "data-valid": formState.isValid || undefined }, formState.isValid ? 'valid' : 'invalid')),
            React.createElement("button", { ref: closeRef, type: "button", className: "rhf-dt-icon", "aria-label": "Close dev panel", title: "Close dev panel", onClick: onClose }, "\u2715")),
        React.createElement("div", { className: "rhf-dt-toolbar" },
            React.createElement("input", { type: "search", className: "rhf-dt-search", placeholder: "Filter fields\u2026", "aria-label": "Filter fields", value: filter, onChange: (event) => setFilter(event.target.value) }),
            React.createElement("button", { type: "button", className: "rhf-dt-icon", "aria-label": "Refresh", title: "Refresh", onClick: refresh }, "\u21BB"),
            React.createElement("button", { type: "button", className: "rhf-dt-icon", "aria-label": expanded ? 'Collapse all' : 'Expand all', title: expanded ? 'Collapse all' : 'Expand all', onClick: onExpand }, expanded ? '−' : '+')),
        React.createElement("p", { className: "rhf-dt-label" },
            "Fields ",
            React.createElement("span", null, names.length)),
        React.createElement("div", { className: "rhf-dt-fields" },
            names.map((name) => (React.createElement(Field, { key: name, name: name, control: control, value: get(values, name), error: get(formState.errors, name), touched: !!get(formState.touchedFields, name), dirty: !!get(formState.dirtyFields, name), expanded: expanded }))),
            !names.length && React.createElement("p", { className: "rhf-dt-empty" }, "No fields")),
        React.createElement("footer", { className: "rhf-dt-state" },
            React.createElement("p", { className: "rhf-dt-label" }, "Form state"),
            React.createElement("div", { className: "rhf-dt-chips" }, FORM_STATE.map((key) => (React.createElement(Chip, { key: key, on: !!formState[key] }, key === 'submitCount' ? `${key}: ${formState[key]}` : key)))))));
}

const styles = `
.rhf-dt {
  --rhf-dt-bg: #0e101c;
  --rhf-dt-page: #081229;
  --rhf-dt-surface: #191d3a;
  --rhf-dt-surface-elevated: #1e2a4a;
  --rhf-dt-border: rgba(81, 99, 145, 0.35);
  --rhf-dt-border-input: #6577a6;
  --rhf-dt-text: #fff;
  --rhf-dt-muted: #98a4c8;
  --rhf-dt-pink: #ec5990;
  --rhf-dt-pink-solid: #d6336f;
  --rhf-dt-link: #ff7aa8;
  --rhf-dt-green: #2ecc71;
  --rhf-dt-string: #e6db74;
  --rhf-dt-literal: #bd93f9;
  --rhf-dt-sans: "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
  --rhf-dt-mono: Menlo, Monaco, Consolas, "Courier New", monospace;
  --rhf-dt-ease: 0.15s ease;
}

.rhf-dt *,
.rhf-dt *::before,
.rhf-dt *::after {
  box-sizing: border-box;
}

.rhf-dt button,
.rhf-dt input,
.rhf-dt summary {
  all: unset;
  box-sizing: border-box;
  font-family: inherit;
  cursor: pointer;
}

.rhf-dt button:focus-visible,
.rhf-dt input:focus-visible,
.rhf-dt summary:focus-visible {
  outline: 2px solid var(--rhf-dt-pink);
  outline-offset: 2px;
}

.rhf-dt .rhf-dt-toggle {
  position: fixed;
  z-index: 99999;
  display: block;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  touch-action: none;
  cursor: grab;
  box-shadow: 0 0 0 1px rgba(236, 89, 144, 0.06), 0 8px 24px -6px rgba(0, 0, 0, 0.6);
  transition: transform var(--rhf-dt-ease), box-shadow var(--rhf-dt-ease);
}

.rhf-dt .rhf-dt-toggle:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 0 4px rgba(236, 89, 144, 0.2), 0 12px 28px -6px rgba(0, 0, 0, 0.6);
}

.rhf-dt .rhf-dt-toggle:active {
  cursor: grabbing;
  transform: scale(0.95);
}

.rhf-dt .rhf-dt-toggle .rhf-dt-logo {
  width: 40px;
  height: 40px;
}

.rhf-dt[data-placement^="top"] .rhf-dt-toggle { top: 12px; }
.rhf-dt[data-placement^="bottom"] .rhf-dt-toggle { bottom: 12px; }
.rhf-dt[data-placement$="right"] .rhf-dt-toggle { right: 12px; }
.rhf-dt[data-placement$="left"] .rhf-dt-toggle { left: 12px; }

.rhf-dt-logo {
  flex: none;
  display: block;
  width: 24px;
  height: 24px;
}

.rhf-dt-panel {
  position: fixed;
  z-index: 99999;
  top: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  width: 340px;
  max-width: calc(100vw - 24px);
  overflow: hidden;
  background: var(--rhf-dt-bg);
  color: var(--rhf-dt-text);
  border: 1px solid var(--rhf-dt-border);
  border-radius: 15px;
  box-shadow: 0 0 0 1px rgba(236, 89, 144, 0.06), 0 30px 80px -20px rgba(0, 0, 0, 0.6);
  font: 14px/1.6 var(--rhf-dt-sans);
  text-align: left;
  opacity: 0;
  transform: translateX(calc(100% + 12px));
  visibility: hidden;
  transition: transform 0.25s ease, opacity 0.25s ease, visibility 0s 0.25s;
}

.rhf-dt[data-placement$="left"] .rhf-dt-panel {
  right: auto;
  left: 12px;
  transform: translateX(calc(-100% - 12px));
}

.rhf-dt .rhf-dt-panel[data-open] {
  opacity: 1;
  transform: none;
  visibility: visible;
  transition-delay: 0s;
}

.rhf-dt-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
  height: 52px;
  padding: 0 12px 0 16px;
  border-bottom: 1px solid var(--rhf-dt-border);
}

.rhf-dt-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-right: auto;
  line-height: 1;
}

.rhf-dt-header strong {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.rhf-dt-status {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--rhf-dt-muted);
  font-size: 12px;
}

.rhf-dt-status::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--rhf-dt-pink);
  box-shadow: 0 0 0 3px rgba(236, 89, 144, 0.2);
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

.rhf-dt-status[data-valid]::before {
  background: var(--rhf-dt-green);
  box-shadow: 0 0 0 3px rgba(46, 204, 113, 0.2);
}

.rhf-dt .rhf-dt-icon {
  display: grid;
  place-items: center;
  flex: none;
  min-width: 30px;
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--rhf-dt-border);
  border-radius: 6px;
  color: var(--rhf-dt-muted);
  font-size: 13px;
  line-height: 1;
  transition: color var(--rhf-dt-ease), border-color var(--rhf-dt-ease), background-color var(--rhf-dt-ease);
}

.rhf-dt .rhf-dt-icon:hover {
  color: var(--rhf-dt-text);
  border-color: var(--rhf-dt-pink);
  background: rgba(236, 89, 144, 0.12);
}

.rhf-dt-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  padding: 12px 16px;
  background: var(--rhf-dt-surface);
  border-bottom: 1px solid var(--rhf-dt-border);
}

.rhf-dt .rhf-dt-search {
  flex: 1;
  min-width: 0;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--rhf-dt-border-input);
  border-radius: 6px;
  background: var(--rhf-dt-page);
  color: var(--rhf-dt-text);
  font-size: 13px;
  cursor: text;
  transition: border-color var(--rhf-dt-ease), box-shadow var(--rhf-dt-ease);
}

.rhf-dt .rhf-dt-search::placeholder {
  color: var(--rhf-dt-muted);
}

.rhf-dt .rhf-dt-search:focus {
  border-color: var(--rhf-dt-pink);
  box-shadow: 0 0 0 3px rgba(236, 89, 144, 0.2);
}

.rhf-dt-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 14px 16px 6px;
  color: var(--rhf-dt-pink);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.rhf-dt-label span {
  color: var(--rhf-dt-muted);
  font-family: var(--rhf-dt-mono);
  letter-spacing: 0;
}

.rhf-dt-fields {
  flex: 1;
  overflow: auto;
  padding: 0 8px 8px;
  scrollbar-width: thin;
  scrollbar-color: #4f6294 transparent;
}

.rhf-dt-empty {
  margin: 0;
  padding: 8px;
  color: var(--rhf-dt-muted);
  font-size: 13px;
}

.rhf-dt-field {
  margin-top: 4px;
  border: 1px solid transparent;
  border-radius: 10px;
  transition: border-color var(--rhf-dt-ease), background-color var(--rhf-dt-ease);
}

.rhf-dt-field[open] {
  background: var(--rhf-dt-page);
  border-color: var(--rhf-dt-border);
}

.rhf-dt-field[data-error] {
  border-color: rgba(236, 89, 144, 0.5);
}

.rhf-dt .rhf-dt-field > summary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 9px;
  transition: background-color var(--rhf-dt-ease);
}

.rhf-dt .rhf-dt-field > summary:hover {
  background: var(--rhf-dt-surface);
}

.rhf-dt-field > summary::before {
  content: "";
  flex: none;
  width: 5px;
  height: 5px;
  margin: 0 2px;
  border-right: 1.5px solid var(--rhf-dt-muted);
  border-bottom: 1.5px solid var(--rhf-dt-muted);
  transform: rotate(-45deg);
  transition: transform var(--rhf-dt-ease);
}

.rhf-dt-field[open] > summary::before {
  transform: rotate(45deg);
}

.rhf-dt-name {
  flex: 1;
  overflow: hidden;
  font-family: var(--rhf-dt-mono);
  font-size: 13px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.rhf-dt-field[data-error] .rhf-dt-name {
  color: var(--rhf-dt-link);
}

.rhf-dt-tag {
  flex: none;
  padding: 0 8px;
  border: 1px solid var(--rhf-dt-border);
  border-radius: 9999px;
  color: var(--rhf-dt-muted);
  font-family: var(--rhf-dt-mono);
  font-size: 11px;
  line-height: 20px;
}

.rhf-dt dl {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 4px 12px;
  margin: 0;
  padding: 4px 12px 0 29px;
  font-family: var(--rhf-dt-mono);
  font-size: 12px;
}

.rhf-dt dt {
  color: var(--rhf-dt-muted);
}

.rhf-dt dd {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.rhf-dt-field[data-error] dd:not(:first-of-type) {
  color: var(--rhf-dt-link);
}

.rhf-dt code {
  font-family: var(--rhf-dt-mono);
  font-size: 12px;
  white-space: pre-wrap;
  background: none;
  color: var(--rhf-dt-text);
  padding: 0;
}

.rhf-dt code[data-type="string"] { color: var(--rhf-dt-string); }
.rhf-dt code[data-type="boolean"],
.rhf-dt code[data-type="number"] { color: var(--rhf-dt-literal); }
.rhf-dt code[data-type="undefined"] { color: var(--rhf-dt-muted); }

.rhf-dt-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 12px 12px 29px;
}

.rhf-dt-chip {
  padding: 0 10px;
  border: 1px dashed var(--rhf-dt-border);
  border-radius: 9999px;
  color: var(--rhf-dt-muted);
  font-family: var(--rhf-dt-mono);
  font-size: 11px;
  line-height: 22px;
  text-decoration: line-through;
  transition: color var(--rhf-dt-ease), background-color var(--rhf-dt-ease), border-color var(--rhf-dt-ease);
}

.rhf-dt-chip[data-on] {
  border: 1px solid rgba(236, 89, 144, 0.5);
  background: rgba(236, 89, 144, 0.12);
  color: var(--rhf-dt-text);
  text-decoration: none;
}

.rhf-dt .rhf-dt-link {
  margin-left: auto;
  padding: 0 10px;
  border: 1px solid var(--rhf-dt-border);
  border-radius: 4px;
  color: var(--rhf-dt-muted);
  font-size: 11px;
  line-height: 22px;
  transition: color var(--rhf-dt-ease), border-color var(--rhf-dt-ease);
}

.rhf-dt .rhf-dt-link:hover {
  color: var(--rhf-dt-text);
  border-color: var(--rhf-dt-pink);
}

.rhf-dt-state {
  flex: none;
  background: var(--rhf-dt-surface);
  border-top: 1px solid var(--rhf-dt-border);
}

.rhf-dt-state .rhf-dt-label {
  padding-top: 12px;
}

.rhf-dt-state .rhf-dt-chips {
  padding: 4px 16px 14px;
}

@media (prefers-reduced-motion: reduce) {
  .rhf-dt *,
  .rhf-dt-panel {
    transition: none !important;
  }
}
`;

const STORAGE_KEY = '__REACT_HOOK_FORM_DEVTOOLS__';
const clamp = (value, max) => Math.max(0, Math.min(value, max));
function useSettings(key) {
    const [settings, setSettings] = React.useState({
        open: false,
        expanded: true,
    });
    React.useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(key) || '{}');
            setSettings((current) => ({ ...current, ...saved }));
        }
        catch (_a) { }
    }, [key]);
    const update = (patch) => setSettings((current) => {
        const next = { ...current, ...patch };
        try {
            localStorage.setItem(key, JSON.stringify(next));
        }
        catch (_a) { }
        return next;
    });
    return [settings, update];
}
function DevToolUI({ id, control, placement = 'top-right', styles: styles$1, }) {
    const [{ open, expanded, ...settings }, update] = useSettings(id ? `${STORAGE_KEY}:${id}` : STORAGE_KEY);
    const [drag, setDrag] = React.useState(null);
    const dragRef = React.useRef(null);
    const position = drag || settings.position;
    const showRef = React.useRef(null);
    const closeRef = React.useRef(null);
    const previousOpen = React.useRef(open);
    React.useEffect(() => {
        var _a;
        if (previousOpen.current !== open) {
            previousOpen.current = open;
            (_a = (open ? closeRef : showRef).current) === null || _a === void 0 ? void 0 : _a.focus();
        }
    }, [open]);
    return (React.createElement("div", { className: "rhf-dt", "data-placement": position
            ? position.x < window.innerWidth / 2
                ? 'top-left'
                : 'top-right'
            : placement },
        React.createElement("style", null, styles),
        !open && (React.createElement("button", { ref: showRef, type: "button", className: "rhf-dt-toggle", "aria-label": "Show dev panel", title: "Show dev panel", style: {
                ...(position && {
                    top: clamp(position.y, window.innerHeight - 40),
                    left: clamp(position.x, window.innerWidth - 40),
                    right: 'auto',
                    bottom: 'auto',
                }),
                ...styles$1 === null || styles$1 === void 0 ? void 0 : styles$1.button,
            }, onPointerDown: (event) => {
                var _a, _b;
                const rect = event.currentTarget.getBoundingClientRect();
                dragRef.current = {
                    x: event.clientX,
                    y: event.clientY,
                    dx: event.clientX - rect.left,
                    dy: event.clientY - rect.top,
                    moved: false,
                };
                (_b = (_a = event.currentTarget).setPointerCapture) === null || _b === void 0 ? void 0 : _b.call(_a, event.pointerId);
            }, onPointerMove: (event) => {
                const start = dragRef.current;
                if (!start ||
                    (!start.moved &&
                        Math.hypot(event.clientX - start.x, event.clientY - start.y) <
                            4)) {
                    return;
                }
                start.moved = true;
                setDrag({
                    x: clamp(event.clientX - start.dx, window.innerWidth - 40),
                    y: clamp(event.clientY - start.dy, window.innerHeight - 40),
                });
            }, onPointerUp: () => {
                if (drag) {
                    update({ position: drag });
                    setDrag(null);
                }
            }, onPointerCancel: () => {
                dragRef.current = null;
                setDrag(null);
            }, onClick: () => {
                var _a;
                const moved = (_a = dragRef.current) === null || _a === void 0 ? void 0 : _a.moved;
                dragRef.current = null;
                if (!moved) {
                    update({ open: true });
                }
            } },
            React.createElement(Logo, null))),
        React.createElement(Panel, { control: control, open: open, expanded: expanded, style: styles$1 === null || styles$1 === void 0 ? void 0 : styles$1.panel, closeRef: closeRef, onClose: () => update({ open: false }), onExpand: () => update({ expanded: !expanded }) })));
}
const DevTool = ({ control, ...props } = {}) => {
    const methods = useFormContext();
    const formControl = control || (methods === null || methods === void 0 ? void 0 : methods.control);
    if (!formControl) {
        throw new Error('DevTool requires a `control` prop or to be rendered inside <FormProvider>.');
    }
    return React.createElement(DevToolUI, { control: formControl, ...props });
};

export { DevTool };
//# sourceMappingURL=devtools.esm.mjs.map
