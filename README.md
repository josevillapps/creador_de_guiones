# Guiones Brutales

PWA para generar guiones de venta (WhatsApp y Reel) desde cero, para cualquier nicho que manejes. Tú das el brief (nicho, producto, objetivo, qué frena al cliente, tono); la IA elige un ángulo y una fórmula de copywriting real y entrega un guion listo para grabar o pegar en WhatsApp — gancho, desarrollo, cierre + CTA, copy del post y nota de producción o mensaje de seguimiento.

Es 100% estática (sin backend): igual que CORTE, se despliega en GitHub Pages y llama directo a la API de Anthropic desde tu navegador con tu propia clave.

## Archivos

```
index.html    estructura de la app
styles.css    identidad visual (guion marcado con lápiz rojo)
app.js        lógica: prompt del generador, llamada a la API, historial
manifest.json manifest de la PWA
sw.js         service worker (caché del shell, nunca toca las llamadas a la API)
icon-*.png    íconos de instalación
```

## Desplegar en GitHub Pages

1. Crea un repo nuevo (puede ser privado) y sube estos archivos a la raíz.
2. En el repo → **Settings → Pages** → Source: `Deploy from a branch` → rama `main`, carpeta `/root`.
3. Espera 1-2 minutos y entra a la URL que te da GitHub Pages.
4. Desde el navegador (celular o computador), usa "Agregar a pantalla de inicio" / "Instalar app" para tenerla como PWA.

## Configurar la clave API (una sola vez por dispositivo)

1. Abre la app → ícono de engranaje (⚙) arriba a la derecha.
2. Pega tu clave de **console.anthropic.com** (empieza por `sk-ant-...`).
3. Elige el modelo (por defecto Claude Sonnet 5, el mejor balance costo/calidad para copy; Opus 4.8 si quieres más potencia, Haiku 4.5 si quieres más velocidad).
4. Guardar.

La clave queda solo en el `localStorage` de ese navegador — nunca se sube al repo ni pasa por ningún servidor intermedio, solo viaja directo hacia la API de Anthropic cuando generas un guion. Si usas la app en otro dispositivo, hay que configurarla de nuevo ahí.

## Cómo genera el guion

`app.js` arma un prompt de sistema con 14 fórmulas de copywriting reales (AIDA, PAS afirmativo, 4U, Sentí-Sintieron-Descubrieron, Curiosity Gap, etc.) y patrones de gancho, más las reglas de marca: tono afirmativo por defecto (sin miedo, sin urgencia inventada, precios honestos si los das), un guion ataca un solo bloqueo, nunca inventa cifras que no le diste. El modelo responde en un formato con marcadores fijos (`###GANCHO###`, `###DESARROLLO###`, etc.) que `app.js` parsea para armar la página del guion.

Para ajustar el tono de marca por defecto o agregar más fórmulas, edita `TONES` y `buildSystemPrompt()` en `app.js`.

## Historial

Cada guion generado queda archivado en el navegador (últimos 24). Se puede reabrir, copiar o borrar. Si limpias los datos del navegador o cambias de dispositivo, el historial no viaja con la app.
