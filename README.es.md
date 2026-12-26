# desliza

Un aviso sutil para que la gente baje en la página. Hay visitantes que ven una portada a pantalla completa y no se dan cuenta de que la página sigue. `desliza` espera un momento y, solo si no se han movido, muestra una señal discreta. Se va apenas bajan.

[Read in English](README.md)

## Uso

```html
<desliza-hint></desliza-hint>
<script src="https://cdn.jsdelivr.net/gh/MrWayne7/desliza@1.0.0/desliza.js" defer></script>
```

También puedes copiar `desliza.js` en tu proyecto. Es un solo archivo, sin dependencias.

## Atributos

| Atributo | Por defecto | Qué hace |
|---|---|---|
| `label` | `Desliza` / `Scroll` | Texto. Sigue el `lang` de la página. Con `label=""` no lleva texto |
| `variant` | `line` | `line`, `dot` o `arrow` |
| `delay` | `1500` | Milisegundos antes de aparecer |
| `threshold` | `40` | Píxeles de scroll para que se vaya |
| `min` | `120` | Mínimo de píxeles por bajar para que aparezca |
| `target` | ninguno | Selector CSS al que baja con el clic |
| `once` | apagado | Aparece una vez por sesión |

Los colores, la letra y la posición se cambian con las variables CSS del [README en inglés](README.md#style).

Licencia MIT.
