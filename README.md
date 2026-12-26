# desliza

A subtle scroll hint for landing pages. Some visitors see a full-screen hero and don't realize the page continues. `desliza` waits a moment and, only if they haven't moved, shows a quiet cue. It leaves as soon as they scroll.

[Leer en español](README.es.md)

## Use

```html
<desliza-hint></desliza-hint>
<script src="https://cdn.jsdelivr.net/gh/MrWayne7/desliza@1.0.0/desliza.js" defer></script>
```

You can also copy `desliza.js` into your project. It is one file with no dependencies.

## Behavior

- Shows only if the page can scroll, and rechecks if content loads later.
- Never shows if the visitor scrolls first.
- Works as a real button: keyboard focus, screen reader label, 44 px target.
- Respects `prefers-reduced-motion`.
- Uses Shadow DOM, so your CSS and its CSS don't collide.

## Attributes

| Attribute | Default | What it does |
|---|---|---|
| `label` | `Scroll` / `Desliza` | Text. Follows the page's `lang`. Use `label=""` for no text |
| `variant` | `line` | `line`, `dot` or `arrow` |
| `delay` | `1500` | Milliseconds before it appears |
| `threshold` | `40` | Pixels scrolled before it leaves |
| `min` | `120` | Minimum scrollable pixels for it to appear |
| `target` | none | CSS selector to scroll to on click |
| `once` | off | Shows once per browser session |

`label` and `variant` are read when the element is first added to the page.

## Style

```css
desliza-hint {
  --desliza-color: #fff;
  --desliza-font: 500 14px/1.2 Georgia, serif;
  --desliza-bottom: 32px;
  --desliza-opacity: 0.9;
  --desliza-z: 50;
}
```

## Events

`desliza:show` and `desliza:hide` bubble up to `document`.

## Tests

```sh
npm install
npx playwright install chromium
npm test
```

MIT license.
