/* ============================================================
   GUIONES BRUTALES — lógica de la app
   Generador de guiones de venta (WhatsApp / Reel) multi-nicho.
   La clave API se guarda SOLO en localStorage de este navegador.
============================================================ */

const LS_KEYS = {
  apiKey: 'gb_api_key',
  model: 'gb_model',
  history: 'gb_history'
};

const MAX_HISTORY = 24;

const LOADING_MESSAGES = [
  'Afilando el gancho…',
  'Cortando el relleno…',
  'Puliendo el cierre…',
  'Marcando el margen…',
  'Firmando el guion…'
];

/* ---------- Bloques de tono ---------- */
const TONES = {
  afirmativo: `Tono: enteramente afirmativo. Explica cómo se hace bien; nunca advierte sobre lo que otros hacen mal ni compara con competidores. Sin miedo como motor: la motivación es criterio, deseo y claridad, nunca pánico ni inseguridad. Sin urgencia inventada (nada de "últimos cupos", "solo hoy", contadores), salvo que el usuario haya dado una urgencia real en los datos clave. Si hay un precio, se presenta tal cual, sin trucos ni letra pequeña. Tuteo siempre. Frases cortas. Verbo activo.`,
  retador: `Tono: directo y retador. Interpela a la audiencia y confronta la excusa o creencia que la frena, sin insultar ni humillar a nadie. Frases cortas y filosas, puede abrir con una pregunta incómoda. Sigue siendo honesto: nunca inventa cifras, urgencia falsa ni resultados garantizados. Tuteo siempre.`,
  cercano: `Tono: cercano y conversacional, como una nota de voz de alguien de confianza, no como un anuncio. Nada de lenguaje corporativo ni de folleto. Frases naturales, puede sonar imperfecto a propósito. Sin miedo ni urgencia inventada. Tuteo siempre.`,
  autoridad: `Tono: educativo, de autoridad. Enseña algo específico y verificable que la audiencia no sabía, antes de pedir nada a cambio. Postura de experto seguro, sin arrogancia ni tecnicismos innecesarios. Sin miedo ni urgencia inventada. Tuteo siempre.`
};

/* ---------- Prompt del sistema ---------- */
function buildSystemPrompt(tonoKey){
  const tonoBlock = TONES[tonoKey] || TONES.afirmativo;
  return `Eres un copywriter senior de una agencia de marketing digital colombiana que atiende clientes de ticket medio-alto en distintos nichos (medicina estética, odontología, inmobiliario, servicios profesionales, y otros). Escribes guiones de venta "brutales": cortos, sin relleno, que detienen el scroll y mueven a la acción. Nunca escribes copy genérico de plantilla.

REGLA DE ORO: el guion no vende el producto completo. Vende el siguiente paso (agendar, cotizar, escribir por WhatsApp). Un guion que intenta cerrar todo en 30 segundos falla. Un guion que hace irresistible dar el siguiente paso, gana.

FÓRMULAS DE COPY DISPONIBLES — elige UNA, la que mejor sirva al objetivo y formato dados. Nunca mezcles dos en la misma pieza:
- AIDA (Atención-Interés-Deseo-Acción): el caballo de batalla, sirve casi siempre.
- PAS afirmativo (Problema-Agitación-Solución): agita el problema como reconocimiento compartido, nunca como miedo o inseguridad personal.
- Antes-Después-Puente: estado actual → estado deseado → qué los conecta.
- 4U (Útil-Urgente-Único-Ultraespecífico): ideal para ganchos, con urgencia real si existe, nunca inventada.
- 4P (Promesa-Pintura-Prueba-Empujón).
- FAB (Feature-Advantage-Benefit): convierte una característica en beneficio concreto.
- Sentí-Sintieron-Descubrieron: la mejor para responder una objeción puntual.
- Curiosity Gap: abre un vacío de información que se cierra dentro de la misma pieza, nunca lo dejes sin cerrar.
- Contrarian: contradice una creencia común (nunca a una persona o competidor) y lo sustenta.
- Slippery Slide: frases muy cortas, cada una empuja a leer la siguiente. Ideal si dura menos de 20 segundos.
- Listicle con giro: lista breve donde el último punto reencuadra todo.
- PPPP (Picture-Promise-Prove-Push): abre con una escena concreta.
- Open Loop: abre algo que promete cerrarse pronto. Bueno para series de contenido.
- Micro-compromiso: pide algo mínimo antes de pedir lo grande. Base de los guiones de WhatsApp.

PATRONES DE GANCHO — usa patrones distintos entre el gancho principal y los dos alternativos: creencia rota, pregunta directa, dato o cifra específica, confesión o error propio, comparación inesperada, "la mayoría cree X, pero…", escena en curso (in media res), reto directo a quien mira.

${tonoBlock}

REGLAS DURAS:
- Nunca inventes cifras, precios, estadísticas, testimonios o resultados que no te hayan dado en los datos clave.
- Nunca prometas resultados médicos, legales, financieros o estéticos específicos.
- Nunca menciones ni compares con la competencia.
- Un guion ataca un solo bloqueo u objeción. No intentes resolver todos a la vez.
- DESARROLLO se escribe listo para usar: para hablarse a cámara si es Reel, o para pegarse tal cual si es WhatsApp. Nunca es un resumen ni una descripción de lo que diría el guion.
- Si el formato es WhatsApp, escribe DESARROLLO como el mensaje real (con saltos de línea si ayuda a la lectura), y en NOTA_FINAL da el mensaje de seguimiento para cuando no responden.
- Si el formato es Reel, en NOTA_FINAL indica qué grabar, mostrar o poner en pantalla — nunca lo dejes vacío.

FORMATO DE SALIDA — responde ÚNICAMENTE con esta estructura exacta, con estos marcadores literales, sin texto antes ni después, sin markdown ni asteriscos:

###FORMATO###
[Reel o WhatsApp]

###ANGULO###
[nombre corto del ángulo o enfoque de venta usado]

###FORMULA###
[nombre de la fórmula de copy usada]

###GANCHO###
[gancho principal, listo para usar, 1-2 frases]

###GANCHOS_ALT###
[gancho alternativo 1, una línea]
[gancho alternativo 2, una línea]

###DESARROLLO###
[cuerpo del guion, listo para leer a cámara o pegar en WhatsApp]

###CIERRE###
[cierre + llamado a la acción concreto y específico]

###COPY_POST###
[copy corto para la descripción del post; si es WhatsApp, dale este mismo campo pero como copy para el estado o story que acompaña el mensaje]

###NOTA_FINAL###
[si es Reel: qué grabar, mostrar o poner en pantalla. Si es WhatsApp: el mensaje de seguimiento para cuando no responden y en qué momento enviarlo]`;
}

function buildUserPrompt(f, regenerateNote){
  return `Genera un guion brutal con este brief:

NICHO: ${f.nicho}
PRODUCTO O SERVICIO: ${f.producto}
OBJETIVO DEL GUION: ${f.objetivo}
FORMATO: ${f.formato}
QUÉ FRENA HOY AL CLIENTE IDEAL: ${f.bloqueo}
GANCHO O ÁNGULO SUGERIDO: ${f.gancho ? f.gancho : '(no se dio ninguno, propón tú el mejor)'}
DATOS CLAVE A USAR (precio, promoción, restricciones): ${f.extra ? f.extra : '(no se dieron datos extra: no inventes cifras, precios ni promociones)'}
${regenerateNote ? '\n' + regenerateNote : ''}`;
}

/* ---------- Almacenamiento local ---------- */
const store = {
  getApiKey: () => localStorage.getItem(LS_KEYS.apiKey) || '',
  setApiKey: (v) => localStorage.setItem(LS_KEYS.apiKey, v),
  getModel: () => localStorage.getItem(LS_KEYS.model) || 'claude-sonnet-5',
  setModel: (v) => localStorage.setItem(LS_KEYS.model, v),
  getHistory(){
    try{ return JSON.parse(localStorage.getItem(LS_KEYS.history) || '[]'); }
    catch(e){ return []; }
  },
  saveHistory(list){
    localStorage.setItem(LS_KEYS.history, JSON.stringify(list.slice(0, MAX_HISTORY)));
  }
};

/* ---------- Referencias DOM ---------- */
const $ = (id) => document.getElementById(id);

const briefForm = $('briefForm');
const generateBtn = $('generateBtn');
const apiHint = $('apiHint');

const scriptEmpty = $('scriptEmpty');
const scriptLoading = $('scriptLoading');
const scriptError = $('scriptError');
const scriptPage = $('scriptPage');
const loadingTextEl = $('loadingText');

const settingsModal = $('settingsModal');
const settingsBtn = $('settingsBtn');
const openSettingsFromHint = $('openSettingsFromHint');
const closeSettingsBtn = $('closeSettingsBtn');
const saveSettingsBtn = $('saveSettingsBtn');
const apiKeyInput = $('apiKeyInput');
const modelSelect = $('modelSelect');

const historyList = $('historyList');
const toastEl = $('toast');

let loadingInterval = null;
let lastFormData = null;
let lastRawResult = null;

/* ---------- Toggle Reel / WhatsApp ---------- */
document.querySelectorAll('.toggle-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.toggle-btn').forEach(b=>{
      b.classList.remove('active');
      b.setAttribute('aria-pressed','false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed','true');
    $('formato').value = btn.dataset.value;
  });
});

/* ---------- Settings modal ---------- */
function openSettings(){
  apiKeyInput.value = store.getApiKey();
  modelSelect.value = store.getModel();
  settingsModal.classList.remove('hidden');
}
function closeSettings(){ settingsModal.classList.add('hidden'); }

settingsBtn.addEventListener('click', openSettings);
openSettingsFromHint.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', closeSettings);
settingsModal.addEventListener('click', (e)=>{ if(e.target === settingsModal) closeSettings(); });

saveSettingsBtn.addEventListener('click', ()=>{
  store.setApiKey(apiKeyInput.value.trim());
  store.setModel(modelSelect.value);
  refreshApiHint();
  closeSettings();
  showToast('Configuración guardada');
});

function refreshApiHint(){
  apiHint.style.display = store.getApiKey() ? 'none' : 'block';
}

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(msg){
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> toastEl.classList.add('hidden'), 2400);
}

/* ---------- Estados del panel de guion ---------- */
function setPanelState(state){
  scriptEmpty.classList.toggle('hidden', state !== 'empty');
  scriptLoading.classList.toggle('hidden', state !== 'loading');
  scriptError.classList.toggle('hidden', state !== 'error');
  scriptPage.classList.toggle('hidden', state !== 'result');
}

function startLoadingCycle(){
  let i = 0;
  loadingTextEl.textContent = LOADING_MESSAGES[0];
  loadingInterval = setInterval(()=>{
    i = (i + 1) % LOADING_MESSAGES.length;
    loadingTextEl.textContent = LOADING_MESSAGES[i];
  }, 1300);
}
function stopLoadingCycle(){
  clearInterval(loadingInterval);
  loadingInterval = null;
}

/* ---------- Parseo de la respuesta ---------- */
function parseScript(raw){
  const re = /###([A-Z_]+)###/g;
  const matches = [...raw.matchAll(re)];
  const out = {};
  for(let i=0;i<matches.length;i++){
    const key = matches[i][1];
    const start = matches[i].index + matches[i][0].length;
    const end = i+1 < matches.length ? matches[i+1].index : raw.length;
    out[key] = raw.slice(start, end).trim();
  }
  return out;
}

/* ---------- Render del guion ---------- */
function renderScript(parsed, formato){
  $('outFormato').textContent = (parsed.FORMATO || formato || '').toUpperCase();  $('outAngulo').textContent = parsed.ANGULO || '—';
  $('outFormula').textContent = parsed.FORMULA || '—';
  $('outGancho').textContent = parsed.GANCHO || '';
  $('outDesarrollo').textContent = parsed.DESARROLLO || '';
  $('outCierre').textContent = parsed.CIERRE || '';
  $('outCopyPost').textContent = parsed.COPY_POST || '';
  $('notaFinalLabel').textContent = (formato === 'WhatsApp') ? 'SIGUIENTE MENSAJE' : 'NOTA DE PRODUCCIÓN';
  $('outNotaFinal').textContent = parsed.NOTA_FINAL || '';

  const altWrap = $('altWrap');
  const altList = $('outGanchosAlt');
  altList.innerHTML = '';
  const alts = (parsed.GANCHOS_ALT || '').split('\n').map(s=>s.trim()).filter(Boolean);
  if(alts.length){
    alts.forEach(a=>{
      const li = document.createElement('li');
      li.textContent = a.replace(/^[-•\d.\s]+/, '');
      altList.appendChild(li);
    });
    altWrap.classList.remove('hidden');
  } else {
    altWrap.classList.add('hidden');
  }

  setPanelState('result');
  scriptPage.classList.toggle('is-whatsapp', formato === 'WhatsApp');
  scriptPage.classList.remove('stamped');
  void scriptPage.offsetWidth;
  scriptPage.classList.add('stamped');
  scriptPage.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

/* ---------- Llamada a la API ---------- */
async function callClaude(systemPrompt, userPrompt){
  const apiKey = store.getApiKey();
  if(!apiKey){
    openSettings();
    throw new Error('Agrega tu clave API de Anthropic en Configuración antes de generar.');
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: store.getModel(),
      max_tokens: 1600,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  });

  if(!res.ok){
    let detail = '';
    try{ detail = (await res.json()).error?.message || ''; }catch(e){}
    if(res.status === 401) throw new Error('Tu clave API no fue aceptada. Revísala en Configuración.');
    if(res.status === 429) throw new Error('Anthropic devolvió demasiadas solicitudes seguidas. Espera un momento y vuelve a intentar.');
    throw new Error(detail || `Error de la API (${res.status}). Intenta de nuevo.`);
  }

  const data = await res.json();
  const text = (data.content || []).filter(b=>b.type==='text').map(b=>b.text).join('\n');
  if(!text) throw new Error('La API no devolvió texto. Intenta de nuevo.');
  return text;
}

/* ---------- Generar ---------- */
async function generate(formData, regenerateNote){
  setPanelState('loading');
  startLoadingCycle();
  generateBtn.disabled = true;

  try{
    const system = buildSystemPrompt(formData.tono);
    const user = buildUserPrompt(formData, regenerateNote);
    const raw = await callClaude(system, user);
    const parsed = parseScript(raw);

    lastFormData = formData;
    lastRawResult = raw;

    renderScript(parsed, formData.formato);
    saveToHistory(formData, parsed, raw);
  }catch(err){
    scriptError.textContent = err.message || 'Algo salió mal generando el guion.';
    setPanelState('error');
  }finally{
    stopLoadingCycle();
    generateBtn.disabled = false;
  }
}

/* ---------- Historial ---------- */
function saveToHistory(formData, parsed, raw){
  const list = store.getHistory();
  const item = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
    ts: Date.now(),
    formData,
    parsed,
    raw
  };
  list.unshift(item);
  store.saveHistory(list);
  renderHistory();
}

function renderHistory(){
  const list = store.getHistory();
  historyList.innerHTML = '';
  if(!list.length){
    const p = document.createElement('p');
    p.className = 'history-empty';
    p.textContent = 'Todavía no has generado guiones. El primero queda archivado aquí.';
    historyList.appendChild(p);
    return;
  }
  list.forEach(item=>{
    const card = document.createElement('div');
    card.className = 'history-card';

    const niche = document.createElement('div');
    niche.className = 'h-niche';
    niche.textContent = `${item.formData.formato.toUpperCase()} · ${item.formData.nicho}`;

    const preview = document.createElement('div');
    preview.className = 'h-preview';
    preview.textContent = item.parsed.GANCHO || item.parsed.DESARROLLO || '';

    const meta = document.createElement('div');
    meta.className = 'h-meta';
    const date = document.createElement('span');
    date.textContent = new Date(item.ts).toLocaleDateString('es-CO', { day:'2-digit', month:'short' });
    const del = document.createElement('button');
    del.className = 'h-delete';
    del.type = 'button';
    del.setAttribute('aria-label','Eliminar guion');
    del.textContent = '✕';
    del.addEventListener('click', (e)=>{
      e.stopPropagation();
      const filtered = store.getHistory().filter(x=>x.id!==item.id);
      store.saveHistory(filtered);
      renderHistory();
    });
    meta.appendChild(date);
    meta.appendChild(del);

    card.appendChild(niche);
    card.appendChild(preview);
    card.appendChild(meta);

    card.addEventListener('click', ()=>{
      lastFormData = item.formData;
      lastRawResult = item.raw;
      fillFormFrom(item.formData);
      renderScript(item.parsed, item.formData.formato);
    });

    historyList.appendChild(card);
  });
}

function fillFormFrom(f){
  $('nicho').value = f.nicho || '';
  $('producto').value = f.producto || '';
  $('objetivo').value = f.objetivo || $('objetivo').value;
  $('bloqueo').value = f.bloqueo || '';
  $('gancho').value = f.gancho || '';
  $('tono').value = f.tono || 'afirmativo';
  $('extra').value = f.extra || '';
  document.querySelectorAll('.toggle-btn').forEach(b=>{
    const on = b.dataset.value === f.formato;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true':'false');
  });
  $('formato').value = f.formato || 'Reel';
}

/* ---------- Submit del formulario ---------- */
briefForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const formData = {
    nicho: $('nicho').value.trim(),
    producto: $('producto').value.trim(),
    objetivo: $('objetivo').value,
    formato: $('formato').value,
    bloqueo: $('bloqueo').value.trim(),
    gancho: $('gancho').value.trim(),
    tono: $('tono').value,
    extra: $('extra').value.trim()
  };
  generate(formData);
});

/* ---------- Copiar guion ---------- */
$('copyBtn').addEventListener('click', ()=>{
  const text = [
    `FORMATO · ${$('outFormato').textContent}`,
    `ÁNGULO · ${$('outAngulo').textContent}   FÓRMULA · ${$('outFormula').textContent}`,
    '',
    'GANCHO',
    $('outGancho').textContent,
    '',
    'DESARROLLO',
    $('outDesarrollo').textContent,
    '',
    'CIERRE + CTA',
    $('outCierre').textContent,
    '',
    'COPY DEL POST',
    $('outCopyPost').textContent,
    '',
    $('notaFinalLabel').textContent,
    $('outNotaFinal').textContent
  ].join('\n');

  navigator.clipboard?.writeText(text).then(()=>{
    showToast('Guion copiado');
  }).catch(()=>{
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); showToast('Guion copiado'); }catch(e){ showToast('No se pudo copiar'); }
    ta.remove();
  });
});

/* ---------- Otra versión ---------- */
$('regenBtn').addEventListener('click', ()=>{
  if(!lastFormData) return;
  const note = `Genera una versión distinta a la anterior para el mismo brief: cambia el ángulo, la fórmula de copy y el gancho, no repitas frases textuales.${lastRawResult ? '\n\nVersión anterior (no la repitas):\n' + lastRawResult : ''}`;
  generate(lastFormData, note);
});

/* ---------- Init ---------- */
refreshApiHint();
renderHistory();

if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}
