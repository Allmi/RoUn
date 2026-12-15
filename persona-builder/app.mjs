import { assemble, companionFields, coreFields, makeId, makePreset, pendingUpdates, safeUrl, withBotRecord } from './model.mjs';
import { exportBackup, importBackup, openStorage, optimizeImage, readFolderHandle, readImage, readLibrary, saveFolderHandle,
  storageInfo, writeLibrary } from './storage.mjs';
import { FOLDER_LIMIT, canPickFolder, fromInput, readFolder, sourceKey } from './folder.mjs';
import { makeDemo } from './demo.mjs';
import { applyI18n, otherLanguageUrl, t } from './i18n.mjs';
import { startTour } from './tour.mjs';
import { button, coreInputs, escape, field, option, renderEditor, renderModuleList, renderPresetList,
  renderSelected, renderSidebar, select } from './view.mjs';

applyI18n();
const $ = selector => document.querySelector(selector);
const workspace = $('#workspace');
const editor = $('#editor');
const sidebar = $('#sidebar');
const dialog = $('#dialog');
let db;
let personal;
let demo = null;
let draft = null;
let saved = null;
let busy = false;
let presetQuery = '';
let moduleQuery = '';
let pickedOnly = false;
const openGroups = new Set();
const thumbnails = new Map();
const folderNames = new Map();
let launcher = false;
// 언어를 바꾸려고 페이지를 떠날 때는 "저장하지 않은 변경" 브라우저 경고를 다시 띄우지 않는다.
let leaving = false;
// 폴더 경로 칸의 저장이 끝나기 전에 버튼 작업이 시작되지 않게 한다. 저장 중일 때만 기다려야
// 폴더 선택 창처럼 클릭 직후에 바로 불러야 하는 브라우저 기능이 막히지 않는다.
let pending = null;
let storageText = '';
const IMAGE_LIMIT = 50;
const MAX_IMAGE_BYTES = 40 * 1024 * 1024;
const SAVE_BATCH = 8;
const currentLibrary = () => demo?.library ?? personal.library;
const dirty = () => !!draft && JSON.stringify(draft) !== JSON.stringify(saved);

function status(message, error = false) {
  $('#status').textContent = message;
  $('#status').toggleAttribute('data-error', error);
}

async function run(action) {
  if (busy) return;
  busy = true;
  workspace.inert = true;
  try {
    if (pending) await pending;
    await action();
  } catch (error) {
    const message = error.message || t('error.generic');
    const errorField = dialog.open && dialog.querySelector('.dialog-error');
    if (errorField) errorField.textContent = message;
    else status(message, true);
  } finally {
    workspace.inert = false;
    busy = false;
  }
}

function forgetThumbnails() {
  for (const url of thumbnails.values()) URL.revokeObjectURL(url);
  thumbnails.clear();
}

async function persist(library, files = new Map(), removed = []) {
  if (demo) {
    for (const id of removed) demo.files.delete(id);
    for (const [id, file] of files) demo.files.set(id, file);
    demo.library = library;
  } else {
    const revision = await writeLibrary(db, personal.revision, library, files, false, removed);
    personal = { revision, library };
  }
  for (const id of removed) {
    if (thumbnails.has(id)) URL.revokeObjectURL(thumbnails.get(id));
    thumbnails.delete(id);
  }
}

function loadPreset(preset) {
  draft = preset ? withBotRecord(structuredClone(preset)) : null;
  saved = draft ? structuredClone(draft) : null;
  moduleQuery = '';
  pickedOnly = false;
  openGroups.clear();
  if (preset) {
    for (const module of currentLibrary().modules) {
      if (module.parentId && preset.parts.some(part => part.moduleId === module.id)) openGroups.add(module.parentId);
    }
  }
  setMobileView('edit');
}

function setMobileView(mode) {
  workspace.dataset.mobileView = mode;
  $('#show-editor').setAttribute('aria-pressed', mode === 'edit');
  $('#show-preview').setAttribute('aria-pressed', mode === 'preview');
}

function getImage(id) {
  return demo ? Promise.resolve(demo.files.get(id)) : readImage(db, id);
}

async function showThumbnail(element, id) {
  if (thumbnails.has(id)) {
    element.src = thumbnails.get(id);
    return;
  }
  try {
    const file = await getImage(id);
    if (!file || !element.isConnected) return;
    if (!thumbnails.has(id)) thumbnails.set(id, URL.createObjectURL(file.thumbnail));
    element.src = thumbnails.get(id);
  } catch (error) {
    if (element.isConnected) element.alt = t('image.openFail');
  }
}

function renderPreviewText() {
  const output = $('#output');
  output.value = assemble(draft);
  $('#copy').disabled = !output.value;
  const indicator = $('#dirty');
  if (indicator) indicator.textContent = dirty() ? t('common.unsaved') : saved ? t('preset.saved') : t('preset.fresh');
  // 출력 내용이 바뀌면 선(실선/점선)도 같은 프레임에 맞춘다. 모듈을 빼거나 설정을 비웠을 때 선이 남지 않게.
  scheduleWires();
}

function renderPreviewImage() {
  const previewImage = $('#preview-image');
  const image = currentLibrary().images.find(item => item.id === draft?.imageId);
  previewImage.hidden = !image;
  previewImage.innerHTML = image ? `<img alt="${escape(image.label || t('image.cover'))}">
    <div><strong>${escape(image.label || t('image.cover'))}</strong><div>
      ${button(t('image.download'), 'download-image', image.id)}</div></div>` : '';
  if (image) void showThumbnail(previewImage.querySelector('img'), image.id);
}

function renderModules() {
  renderModuleList($('#module-list'), currentLibrary(), draft, moduleQuery, pickedOnly, openGroups);
}

function renderParts() {
  renderModules();
  if (draft) renderSelected($('#selected'), currentLibrary(), draft);
  renderPreviewText();
}

function render() {
  const library = currentLibrary();
  const empty = !library.personas.length && !library.modules.length && !draft;
  $('#welcome').hidden = !empty;
  workspace.hidden = empty;
  $('#demo').hidden = empty && !demo;
  $('#demo .label').textContent = t(demo ? 'rail.mine' : 'rail.demo');
  $('#demo').title = t(demo ? 'rail.mineTitle' : 'rail.demoTitle');
  $('#export').disabled = !!demo;
  $('#import').disabled = !!demo;
  renderSidebar(sidebar, library, draft, !!demo);
  sidebar.querySelector('[name=filter]').value = presetQuery;
  renderPresetList(sidebar.querySelector('.preset-list'), library, draft, presetQuery);
  renderEditor(editor, library, draft, draft ? folderNames.get(draft.personaId) ?? '' : '', launcher);
  editor.querySelector('[name=module-query]').value = moduleQuery;
  if (draft) editor.querySelector('[name=picked-only]').checked = pickedOnly;
  renderParts();
  renderPreviewImage();
  for (const img of editor.querySelectorAll('img[data-image]')) void showThumbnail(img, img.dataset.image);
  showStorage();
  if (draft) void refreshFolderName(draft.personaId);
  scheduleWires();
}

// 기억해 둔 폴더 이름은 비동기로 읽는다. 다 읽었을 때 사용자가 무언가를 하고 있으면 화면을 다시 그리지 않고,
// 다음 화면 갱신 때 반영한다(입력 중인 칸의 포커스나 열린 대화상자를 건드리지 않기 위해).
async function refreshFolderName(personaId) {
  if (demo || !db || folderNames.has(personaId)) return;
  folderNames.set(personaId, '');
  const handle = await readFolderHandle(db, personaId).catch(() => null);
  if (!handle) return;
  folderNames.set(personaId, handle.name);
  const idle = !busy && !dialog.open && !editor.contains(document.activeElement);
  if (idle && draft?.personaId === personaId) render();
}

function showStorage() {
  const target = editor.querySelector('#storage-usage');
  if (target) target.textContent = storageText;
}

async function refreshStorage(askToKeep = false) {
  if (demo) return;
  const info = await storageInfo(askToKeep).catch(() => null);
  if (!info) return;
  const mb = bytes => bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(1)}GB` : `${(bytes / 1024 ** 2).toFixed(1)}MB`;
  storageText = t('storage.used', { used: mb(info.usage), quota: mb(info.quota) }) +
    t(info.kept ? 'storage.kept' : 'storage.notKept');
  showStorage();
}

// 입력 노드의 포트에서 출력 노드로 이어지는 선. 실제로 출력에 들어가는 것만 실선으로 그린다.
function drawWires() {
  const svg = $('#wires');
  const target = $('#out-port');
  if (!draft || !target || !target.getClientRects().length || !svg.getClientRects().length) {
    if (svg.firstChild) svg.replaceChildren();
    return;
  }
  const area = workspace.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const x2 = end.left + end.width / 2 - area.left;
  const y2 = end.top + end.height / 2 - area.top;
  const used = {
    core: true, modules: draft.parts.length > 0,
    setup: companionFields.some(name => draft[name].trim()), images: !!draft.imageId,
  };
  svg.setAttribute('viewBox', `0 0 ${Math.round(area.width)} ${Math.round(area.height)}`);
  // 선 요소는 포트마다 하나씩 재사용하고 좌표만 바꾼다. 스크롤 중에도 DOM을 새로 만들지 않는다.
  const ports = [...editor.querySelectorAll('.port[data-port]')];
  const paths = new Map([...svg.children].map(path => [path.dataset.port, path]));
  for (const port of ports) {
    const box = port.getBoundingClientRect();
    const x1 = Math.round(box.left + box.width / 2 - area.left);
    const y1 = Math.round(box.top + box.height / 2 - area.top);
    const on = !!used[port.dataset.port];
    port.toggleAttribute('data-active', on);
    const bend = Math.max(24, Math.round((x2 - x1) / 2));
    let path = paths.get(port.dataset.port);
    if (!path) {
      path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.dataset.port = port.dataset.port;
      svg.append(path);
    }
    paths.delete(port.dataset.port);
    path.setAttribute('class', `wire ${on ? 'on' : 'off'}`);
    path.dataset.tone = port.dataset.tone;
    const d = `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`;
    if (path.getAttribute('d') !== d) path.setAttribute('d', d);
  }
  for (const stale of paths.values()) stale.remove();
}

let wireFrame = 0;
function scheduleWires() {
  if (wireFrame) return;
  wireFrame = requestAnimationFrame(() => {
    wireFrame = 0;
    drawWires();
  });
}

function modal(title, content, onSubmit, submitText = t('common.save')) {
  if (dialog.open) dialog.close();
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  dialog.innerHTML = `<form><h2 id="dialog-title">${escape(title)}</h2>${content}
    <p class="dialog-error" role="alert"></p>
    <div class="actions">
      ${onSubmit ? `<button type="submit" class="primary">${escape(submitText)}</button>` : ''}
      ${button(t(onSubmit ? 'common.cancel' : 'common.close'), 'close-dialog')}
    </div></form>`;
  const form = dialog.querySelector('form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (onSubmit) void run(async () => {
      const values = new FormData(form);
      form.inert = true;
      try { await onSubmit(values); } finally { form.inert = false; }
    });
  });
  dialog.showModal();
  return form;
}

function closeDialog() { if (dialog.open) dialog.close(); }

function saveCandidate(candidate, library) {
  const name = candidate.name.trim();
  if (!name) throw new Error(t('error.presetName'));
  const url = candidate.url.trim();
  if (url && !safeUrl(url)) throw new Error(t('error.botUrl'));
  const preset = structuredClone({ ...candidate, name, url, botName: candidate.botName.trim(), note: candidate.note.trim() });
  const index = library.presets.findIndex(item => item.id === preset.id);
  if (index < 0) library.presets.push(preset);
  else library.presets[index] = preset;
  return preset;
}

async function savePreset() {
  const library = structuredClone(currentLibrary());
  const preset = saveCandidate(draft, library);
  await persist(library);
  draft = structuredClone(preset);
  saved = structuredClone(preset);
  status(t(demo ? 'status.savedDemo' : 'status.saved'));
  render();
}

function beforeSwitch(action) {
  if (!dirty()) return action();
  return new Promise(resolve => {
    modal(t('common.unsaved'), `<p>${t('unsaved.body')}</p>
      <div class="actions">
        ${button(t('unsaved.save'), 'switch-save', '', 'class="primary"')}
        ${button(t('unsaved.discard'), 'switch-discard')}
      </div>`, null);
    let choice = null;
    dialog.addEventListener('close', () => resolve(choice), { once: true });
    dialog.querySelectorAll('[data-action^=switch-]').forEach(control => control.addEventListener('click', () => {
      choice = control.dataset.action;
      closeDialog();
    }));
  }).then(async choice => {
    if (!choice) return;
    if (choice === 'switch-save') await savePreset();
    return action();
  });
}

function editPersona(id) {
  const existing = currentLibrary().personas.find(item => item.id === id);
  const persona = existing ?? { id: makeId(), ...Object.fromEntries(coreFields.map(key => [key, ''])) };
  const form = modal(t(existing ? 'persona.edit' : 'persona.add'),
    coreInputs(persona) + (existing ? button(t('image.gallery'), 'gallery', id) : ''), async values => {
      const next = { ...persona, id: persona.id, ...Object.fromEntries(coreFields.map(key => [key, values.get(key).trim()])) };
      if (!next.name) throw new Error(t('error.personaName'));
      const library = structuredClone(currentLibrary());
      if (existing) library.personas[library.personas.findIndex(item => item.id === id)] = next;
      else library.personas.push(next);
      await persist(library);
      closeDialog();
      if (!existing && !draft) {
        draft = makePreset(next);
        saved = null;
      }
      status(t('status.personaSaved'));
      render();
    });
  form.elements['core-choice'].addEventListener('change', event => {
    const choice = event.target.value;
    if (!choice) return;
    form.elements.gender.value = choice;
    form.elements.pronouns.value = { Woman: 'she/her', Man: 'he/him', 'Non-binary': 'they/them' }[choice];
  });
}

function newPreset() {
  const personas = currentLibrary().personas;
  modal(t('preset.new'), select('persona', t('sidebar.core'), personas.map(persona => option(persona.id, persona.name)).join('')) +
    field('name', t('preset.name'), '', false, 'required'), values => {
    const name = values.get('name').trim();
    if (!name) throw new Error(t('error.presetName'));
    const persona = personas.find(item => item.id === values.get('persona'));
    loadPreset(null);
    draft = { ...makePreset(persona), name };
    closeDialog();
    render();
  }, t('preset.start'));
}

function editModule(id) {
  const current = currentLibrary();
  const existing = current.modules.find(item => item.id === id);
  const module = existing ?? { id: makeId(), title: '', body: '', parentId: null, archived: false };
  const hasChildren = current.modules.some(item => item.parentId === module.id);
  const roots = current.modules.filter(item => item.parentId === null && item.id !== module.id && !item.archived);
  const parent = hasChildren ? `<p>${t('module.hasChildren')}</p>` :
    select('parentId', t('module.parent'), option('', t('common.none'), !module.parentId) + roots.map(root =>
      option(root.id, root.title, root.id === module.parentId)).join(''));
  modal(t(existing ? 'module.editTitle' : 'module.addTitle'),
    field('title', t('module.name'), module.title, false, 'required') + parent + field('body', t('module.body'), module.body, true) +
    (existing ? button(t('module.archive'), 'archive-module', id) : ''), async values => {
      const title = values.get('title').trim();
      if (!title) throw new Error(t('error.moduleName'));
      const updated = { ...module, title, body: values.get('body'), parentId: values.get('parentId') || null };
      const library = structuredClone(currentLibrary());
      if (existing) library.modules[library.modules.findIndex(item => item.id === id)] = updated;
      else library.modules.push(updated);
      await persist(library);
      if (updated.parentId) openGroups.add(updated.parentId);
      closeDialog();
      status(t('status.moduleSaved'));
      render();
    });
}

function pickModule(id, checked) {
  if (!draft) return;
  if (checked) {
    const module = currentLibrary().modules.find(item => item.id === id);
    draft.parts.push({ moduleId: id, title: module.title, body: module.body, override: null });
  } else draft.parts = draft.parts.filter(part => part.moduleId !== id);
  if (pickedOnly) renderModules();
  renderSelected($('#selected'), currentLibrary(), draft);
  renderPreviewText();
}

function editOverride(id) {
  const part = draft.parts.find(item => item.moduleId === id);
  modal(part.title, `<p>${t('override.body')}</p>
    ${field('body', t('module.body'), part.override ?? part.body, true)}
    <label class="check"><input type="checkbox" name="reset"> ${t('override.reset')}</label>`, values => {
    part.override = values.has('reset') ? null : values.get('body');
    closeDialog();
    renderParts();
  });
}

function reviewUpdates() {
  const changes = pendingUpdates(currentLibrary(), draft);
  modal(t('review.title'), changes.map((change, index) => `<div class="update-row stack">
    <label class="check"><input type="checkbox" name="update" value="${index}">${escape(change.label)}</label>
    <small>${t('review.before')}</small><pre>${escape(change.before || t('review.empty'))}</pre>
    <small>${t('review.after')}</small><pre>${escape(change.after || t('review.empty'))}</pre>
    ${change.local !== null ? `<small>${t('review.local')}</small>` : ''}
  </div>`).join(''), values => {
    for (const index of values.getAll('update')) changes[Number(index)].apply();
    closeDialog();
    render();
  }, t('review.apply'));
}

function gallery(personaId, showArchived = false) {
  const images = currentLibrary().images.filter(image => image.personaId === personaId);
  const active = images.filter(image => !image.archived).length;
  const selected = images.filter(image => image.archived === showArchived);
  const form = modal(t('gallery.title'), `<p>${t('gallery.inUse', { n: active })}</p>
    <div class="actions">
      ${button(t(showArchived ? 'gallery.showActive' : 'gallery.showArchived'), showArchived ? 'gallery' : 'archived-gallery', personaId)}
    </div>
    ${!showArchived && active < 50
      ? `<label class="field"><span>${t('image.add')}</span><input type="file" name="upload" data-persona="${escape(personaId)}" accept="image/*" multiple></label>` : ''}
    ${selected.map(image => `<div class="gallery-card item-line">
      <img alt="" data-image="${escape(image.id)}" loading="lazy" decoding="async">
      <span>${escape(image.label || t('image.untitled'))}</span>
      ${button(t('gallery.editLabel'), 'edit-image', image.id)}
    </div>`).join('') || `<p>${t('gallery.none')}</p>`}`, null);
  for (const img of form.querySelectorAll('img')) void showThumbnail(img, img.dataset.image);
}

// 이미지를 최적화해 페르소나 갤러리에 넣는다. 같은 파일(이름·크기·수정 시각이 같음)은 다시 넣지 않고,
// 50장이 차면 나머지는 건너뛴다. 몇 장씩 나눠 저장해서, 도중에 실패해도 앞에서 저장한 것은 남고
// 메모리에 압축본이 한꺼번에 쌓이지 않는다.
async function addImages(personaId, sources) {
  const start = currentLibrary().images.filter(image => image.personaId === personaId);
  const known = new Set(start.map(image => image.sourceKey).filter(Boolean));
  let room = IMAGE_LIMIT - start.filter(image => !image.archived).length;
  const result = { added: 0, duplicate: 0, full: 0, tooLarge: 0, failed: [], truncated: !!sources.truncated };
  let batch = { images: [], files: new Map() };
  const flush = async () => {
    if (!batch.images.length) return;
    const library = structuredClone(currentLibrary());
    library.images.push(...batch.images);
    await persist(library, batch.files);
    result.added += batch.images.length;
    batch = { images: [], files: new Map() };
  };
  for (const [index, source] of sources.entries()) {
    const key = sourceKey(source);
    if (known.has(key)) { result.duplicate++; continue; }
    if (room <= 0) { result.full++; continue; }
    if (source.size > MAX_IMAGE_BYTES) { result.tooLarge++; continue; }
    status(t('import.saving', { i: index + 1, total: sources.length }));
    let file;
    try { file = await optimizeImage(source); } catch { result.failed.push(source.name); continue; }
    const id = makeId();
    batch.images.push({ id, personaId, label: source.name.replace(/\.[^.]+$/, ''), note: '', archived: false,
      type: file.full.type, sourceKey: key });
    batch.files.set(id, file);
    known.add(key);
    room--;
    if (batch.images.length >= SAVE_BATCH) await flush();
  }
  try { await flush(); } catch (error) {
    if (!result.added) throw error;
    result.error = error.message;
  }
  if (result.added) void refreshStorage(true);
  return result;
}

function importSummary(result, where = '') {
  const parts = [t('import.saved', { where, n: result.added })];
  if (result.duplicate) parts.push(t('import.duplicate', { n: result.duplicate }));
  if (result.full) parts.push(t('import.full', { limit: IMAGE_LIMIT, n: result.full }));
  if (result.tooLarge) parts.push(t('import.tooLarge', { n: result.tooLarge }));
  if (result.failed.length) {
    parts.push(t('import.failed', { n: result.failed.length, names: result.failed.slice(0, 2).join(', '),
      more: result.failed.length > 2 ? t('import.more') : '' }));
  }
  if (result.truncated) parts.push(t('import.truncated', { n: FOLDER_LIMIT }));
  if (result.error) parts.push(t('import.error', { error: result.error }));
  return parts.join(' ');
}

async function importFiles(personaId, files, where = '') {
  if (!files.length) throw new Error(t('error.noImages'));
  const result = await addImages(personaId, files);
  render();
  if (dialog.open && dialog.querySelector('[name=upload]')) gallery(personaId);
  const message = importSummary(result, where);
  status(message, !!result.error || (!result.added && (!!result.failed.length || !!result.tooLarge)));
}

async function uploadImages(input) {
  const files = [...input.files];
  input.value = '';
  await importFiles(input.dataset.persona, files);
}

async function importFolder(personaId, again = false) {
  if (!canPickFolder()) {
    // 폴더 핸들을 지원하지 않는 브라우저는 폴더 선택 입력칸으로 대신한다.
    const input = $('#folder-input');
    input.dataset.persona = personaId;
    input.click();
    return;
  }
  let handle;
  if (again) {
    handle = await readFolderHandle(db, personaId);
    if (!handle) throw new Error(t('error.noRescanFolder'));
    if (await handle.requestPermission({ mode: 'read' }) !== 'granted') throw new Error(t('error.folderDenied'));
  } else {
    try { handle = await window.showDirectoryPicker({ id: 'persona-images', mode: 'read' }); } catch (error) {
      if (error.name === 'AbortError') return;
      throw error;
    }
  }
  if (!demo) {
    await saveFolderHandle(db, personaId, handle).catch(() => {});
    folderNames.set(personaId, handle.name);
  }
  await importFiles(personaId, await readFolder(handle), t('import.whereFolderNamed', { name: handle.name }));
}

// 로컬 실행기(serve.py)로 켰을 때만 있는 기능. 다른 방법으로 열면 이 요청은 실패하고 버튼은 숨겨진다.
async function detectLauncher() {
  try {
    const response = await fetch('/api/ping', { cache: 'no-store' });
    return response.ok && (await response.json()).launcher === true;
  } catch { return false; }
}

async function launcherCall(path, body) {
  const response = await fetch(path, { method: 'POST', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-Persona-Builder': '1' }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.code ? t(`server.${result.code}`, { detail: result.detail ?? '' }) : result.error || t('server.failed'));
  }
  return result;
}

async function saveImageFolder(personaId, path) {
  const library = structuredClone(currentLibrary());
  const persona = library.personas.find(item => item.id === personaId);
  if (!persona || (persona.imageFolder ?? '') === path) return;
  persona.imageFolder = path;
  await persist(library);
  status(t(path ? 'status.folderPathSaved' : 'status.folderPathCleared'));
}

async function openImageFolder(personaId) {
  const input = editor.querySelector('[name=imageFolder]');
  const path = input.value.trim().replace(/^"(.*)"$/, '$1');
  await saveImageFolder(personaId, path);
  await launcherCall('/api/open-folder', { path });
  status(t('status.folderOpened'));
}

async function browseImageFolder(personaId) {
  status(t('status.folderPicking'));
  const { path } = await launcherCall('/api/pick-folder', {});
  if (!path) { status(t('status.folderNotPicked')); return; }
  await saveImageFolder(personaId, path);
  editor.querySelector('[name=imageFolder]').value = path;
  status(t('status.folderPathSaved'));
}

// 끌어다 놓은 파일과 폴더를 모두 모은다. 폴더 핸들은 이벤트 안에서 바로 요청해야 한다.
async function droppedImages(transfer) {
  const requests = [...transfer.items].filter(item => item.kind === 'file')
    .map(item => item.getAsFileSystemHandle?.() ?? Promise.resolve(null));
  const plain = [...transfer.files];
  const handles = await Promise.all(requests);
  if (!handles.some(Boolean)) return fromInput(plain);
  const found = [];
  for (const handle of handles) {
    if (handle?.kind === 'directory') found.push(...await readFolder(handle));
    else if (handle?.kind === 'file') found.push(...fromInput([await handle.getFile()]));
  }
  return found;
}

// 저장한 프리셋이나 편집 중인 프리셋이 대표 이미지로 쓰고 있으면 지우지 않는다.
const imageInUse = id => draft?.imageId === id || currentLibrary().presets.some(preset => preset.imageId === id);

function editImage(id) {
  const image = currentLibrary().images.find(item => item.id === id);
  const removable = image.archived && !imageInUse(id);
  modal(t('image.editTitle'), field('label', t('image.label'), image.label) + field('note', t('image.note'), image.note, true) +
    `<label class="check"><input type="checkbox" name="archived" ${image.archived ? 'checked' : ''}> ${t('image.keepArchived')}</label>` +
    (image.archived ? `<div class="danger-zone stack">${removable
      ? `<small>${t('image.deleteInfo')}</small>${button(t('image.deleteNow'), 'delete-image', id, 'class="danger"')}`
      : `<small>${t('image.deleteBlocked')}</small>`}</div>` : ''),
  async values => {
    const archived = values.has('archived');
    const library = structuredClone(currentLibrary());
    const updated = library.images.find(item => item.id === id);
    if (!archived && image.archived &&
        library.images.filter(item => item.personaId === image.personaId && !item.archived).length >= 50) {
      throw new Error(t('error.imageRestoreFull'));
    }
    Object.assign(updated, { label: values.get('label').trim(), note: values.get('note'), archived });
    await persist(library);
    render();
    gallery(image.personaId, archived);
  });
}

function deleteImage(id) {
  const image = currentLibrary().images.find(item => item.id === id);
  if (!image?.archived || imageInUse(id)) throw new Error(t('error.imageDelete'));
  modal(t('image.deleteTitle'), `<p>${escape(t('image.deleteBody', { name: image.label || t('image.untitled') }))}</p>
    <p>${t('image.deleteWarn')}</p>`, async () => {
    const library = structuredClone(currentLibrary());
    library.images = library.images.filter(item => item.id !== id);
    await persist(library, new Map(), [id]);
    void refreshStorage();
    render();
    gallery(image.personaId, true);
    status(t('status.imageDeleted'));
  }, t('image.deleteNow'));
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function downloadImage(id) {
  const image = currentLibrary().images.find(item => item.id === id);
  const file = await getImage(id);
  if (!file) throw new Error(t('image.fileMissing'));
  const extension = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }[image.type];
  download(file.full, `${(image.label || 'persona').replace(/[<>:"/\\|?*]/g, '_')}.${extension}`);
}

async function toggleDemo() {
  if (demo) {
    demo = null;
    status(t('status.backToMine'));
  } else {
    demo = await makeDemo();
    status(t('status.demoOpened'));
  }
  forgetThumbnails();
  presetQuery = '';
  loadPreset(currentLibrary().presets[0]);
  render();
}

// 주소의 demo=1: 예시 작업공간으로 시작한다. 개인 라이브러리는 건드리지 않는다.
async function openDemo() {
  if (!demo) await toggleDemo();
}

// 사용법 투어: 예시 작업공간의 판타지 프리셋을 열어 두고 단계별로 실제 노드를 밝힌다.
async function beginTour() {
  await beforeSwitch(async () => {
    await openDemo();
    loadPreset(currentLibrary().presets[1] ?? currentLibrary().presets[0]);
    render();
    startTour({ setMobileView, returnFocus: $('#guide') });
  });
}

async function copyDemo() {
  const library = structuredClone(personal.library);
  // Create a fresh identity set even when a visitor imports the same demo twice.
  const ids = new Map(Object.values(demo.library).flat().map(item => [item.id, makeId()]));
  const copy = structuredClone(demo.library);
  for (const collection of Object.values(copy)) {
    for (const item of collection) {
      item.id = ids.get(item.id);
      for (const key of ['parentId', 'personaId', 'imageId']) if (item[key]) item[key] = ids.get(item[key]);
      if (item.parts) for (const part of item.parts) part.moduleId = ids.get(part.moduleId);
    }
  }
  for (const key of Object.keys(library)) library[key].push(...copy[key]);
  const files = new Map([...demo.files].map(([id, data]) => [ids.get(id), data]));
  const revision = await writeLibrary(db, personal.revision, library, files);
  personal = { revision, library };
  const active = copy.presets.find(item => item.id === ids.get(draft?.id)) ?? copy.presets[0];
  demo = null;
  forgetThumbnails();
  presetQuery = '';
  loadPreset(active);
  status(t('status.demoCopied'));
  render();
}

async function restoreFile(file) {
  const backup = await importBackup(file);
  const count = library => t('restore.counts', { p: library.personas.length, m: library.modules.length,
    s: library.presets.length, i: library.images.length });
  modal(t('restore.title'), `<p>${t('restore.current', { counts: count(personal.library) })}</p>
    <p>${t('restore.backup', { counts: count(backup.library) })}</p><p>${t('restore.warn')}</p>`, async () => {
    const revision = await writeLibrary(db, personal.revision, backup.library, backup.files, true);
    personal = { revision, library: backup.library };
    forgetThumbnails();
    folderNames.clear();
    presetQuery = '';
    loadPreset(personal.library.presets[0]);
    closeDialog();
    void refreshStorage();
    status(t('status.restored'));
    render();
  }, t('restore.apply'));
}

function movePart(id, step) {
  const index = draft.parts.findIndex(item => item.moduleId === id);
  const target = index + step;
  if (index < 0 || target < 0 || target >= draft.parts.length) return;
  [draft.parts[index], draft.parts[target]] = [draft.parts[target], draft.parts[index]];
  renderParts();
}

async function archiveModule(id) {
  const library = structuredClone(currentLibrary());
  for (const module of library.modules) {
    if (module.id === id || module.parentId === id) module.archived = true;
  }
  await persist(library);
  closeDialog();
  status(t('status.moduleArchived'));
  render();
}

function archivedModules() {
  const modules = currentLibrary().modules;
  modal(t('module.archived'), modules.filter(module => module.archived).map(module =>
    `<div class="item-line"><strong>${escape(module.title)}</strong>
      ${button(t('common.restore'), 'restore-module', module.id,
        modules.some(parent => parent.id === module.parentId && parent.archived) ? `disabled title="${escape(t('module.restoreParentFirst'))}"` : '')}</div>`
  ).join(''), null);
}

async function restoreModule(id) {
  const library = structuredClone(currentLibrary());
  library.modules.find(module => module.id === id).archived = false;
  await persist(library);
  closeDialog();
  status(t('status.moduleRestored'));
  render();
}

const actions = {
  'open-preset': id => beforeSwitch(() => {
    loadPreset(currentLibrary().presets.find(item => item.id === id));
    render();
  }),
  'new-preset': () => beforeSwitch(newPreset),
  'duplicate': () => beforeSwitch(() => {
    const original = currentLibrary().presets.find(item => item.id === draft.id);
    if (!original) return;
    loadPreset(original);
    draft.id = makeId();
    draft.name += t('preset.copySuffix');
    // 복제는 다른 봇에 쓰려는 경우가 많아서 봇 기록은 비운다.
    Object.assign(draft, { botName: '', url: '', note: '' });
    saved = null;
    render();
  }),
  save: savePreset,
  'add-persona': () => editPersona(),
  'edit-persona': editPersona,
  'add-module': () => editModule(),
  'edit-module': editModule,
  'archive-module': archiveModule,
  'archived-modules': archivedModules,
  'restore-module': restoreModule,
  'remove-part': id => { pickModule(id, false); renderModules(); },
  override: editOverride,
  up: id => movePart(id, -1),
  down: id => movePart(id, 1),
  updates: reviewUpdates,
  gallery: id => gallery(id),
  'archived-gallery': id => gallery(id, true),
  'edit-image': editImage,
  'delete-image': deleteImage,
  'pick-image': id => {
    draft.imageId = draft.imageId === id ? null : id;
    for (const pick of editor.querySelectorAll('[data-action=pick-image]')) {
      pick.setAttribute('aria-pressed', pick.dataset.id === draft.imageId);
    }
    renderPreviewImage();
    renderPreviewText();
  },
  'open-image-folder': openImageFolder,
  'browse-image-folder': browseImageFolder,
  'import-folder': id => importFolder(id),
  'rescan-folder': id => importFolder(id, true),
  'download-image': downloadImage,
  'copy-demo': () => beforeSwitch(copyDemo),
};

document.addEventListener('click', event => {
  const control = event.target.closest('button[data-action]');
  if (!control || control.disabled) return;
  if (control.dataset.action === 'close-dialog') {
    closeDialog();
    return;
  }
  const action = actions[control.dataset.action];
  if (action) void run(() => action(control.dataset.id));
});

sidebar.addEventListener('input', event => {
  if (event.target.name !== 'filter') return;
  presetQuery = event.target.value;
  renderPresetList(sidebar.querySelector('.preset-list'), currentLibrary(), draft, presetQuery);
});

editor.addEventListener('input', event => {
  const input = event.target;
  if (input.name === 'module-query') {
    moduleQuery = input.value;
    renderModules();
  }
  if (!draft || !['name', 'botName', 'url', 'note', 'ageOverride', 'role', 'relationship', 'situation'].includes(input.name)) return;
  draft[input.name] = input.value;
  if (input.name === 'url') {
    const link = $('#companion-link');
    const href = safeUrl(input.value);
    link.hidden = !href;
    if (href) link.href = href;
    else link.removeAttribute('href');
  }
  renderPreviewText();
});

editor.addEventListener('change', event => {
  const input = event.target;
  if (input.name === 'upload') {
    void run(() => uploadImages(input));
    return;
  }
  if (input.name === 'imageFolder') {
    // 곧바로 이어지는 버튼 클릭이 이 저장이 끝난 뒤에 실행되도록 run()이 기다린다.
    pending = saveImageFolder(input.dataset.persona, input.value.trim())
      .catch(error => status(error.message, true))
      .finally(() => { pending = null; });
    return;
  }
  if (input.name === 'picked-only') {
    pickedOnly = input.checked;
    renderModules();
  }
  if (!draft) return;
  if (input.dataset.moduleId) pickModule(input.dataset.moduleId, input.checked);
  if (input.name === 'imageId') {
    draft.imageId = input.value || null;
    renderPreviewImage();
    renderPreviewText();
  }
  if (input.name === 'use-core-age') {
    draft.ageOverride = input.checked ? null : draft.core.age;
    const age = editor.querySelector('[name=ageOverride]');
    age.disabled = input.checked;
    age.value = draft.ageOverride ?? draft.core.age;
    renderPreviewText();
  }
});

editor.addEventListener('toggle', event => {
  const group = event.target.dataset.group;
  if (!group || moduleQuery.trim() || pickedOnly || !event.target.isConnected) return;
  if (event.target.open) openGroups.add(group);
  else openGroups.delete(group);
}, true);

dialog.addEventListener('change', event => {
  if (event.target.name === 'upload') void run(() => uploadImages(event.target));
});

$('#welcome-persona').addEventListener('click', () => void run(() => editPersona()));
for (const id of ['#welcome-demo', '#demo']) {
  $(id).addEventListener('click', () => void run(() => beforeSwitch(toggleDemo)));
}
$('#guide').addEventListener('click', () => void run(beginTour));
$('#lang-switch').addEventListener('click', () => void run(() => beforeSwitch(() => {
  leaving = true;
  location.assign(otherLanguageUrl(demo ? { demo: '1' } : {}));
})));
$('#show-editor').addEventListener('click', () => setMobileView('edit'));
$('#show-preview').addEventListener('click', () => setMobileView('preview'));
$('#export').addEventListener('click', () => void run(async () => {
  const backup = await exportBackup(personal.library, getImage);
  download(backup, `persona-backup-${new Date().toISOString().slice(0, 10)}.json`);
  status(t(dirty() ? 'status.backupSavedOnly' : 'status.backupDone'));
}));
$('#import').addEventListener('click', () => { if (!busy) $('#backup-file').click(); });
$('#backup-file').addEventListener('change', event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (file) void run(() => beforeSwitch(() => restoreFile(file)));
});
$('#copy').addEventListener('click', async () => {
  const output = $('#output');
  try {
    await navigator.clipboard.writeText(output.value);
    status(t('preview.copied'));
  } catch {
    output.focus();
    output.select();
    status(t('preview.selected'));
  }
});
$('#folder-input').addEventListener('change', event => {
  const input = event.target;
  const files = fromInput(input.files);
  const personaId = input.dataset.persona;
  input.value = '';
  void run(() => importFiles(personaId, files, t('import.whereFolder')));
});
for (const type of ['dragover', 'dragenter']) {
  editor.addEventListener(type, event => {
    const target = event.target.closest('[data-node=images]');
    if (!target || !draft || ![...event.dataTransfer.types].includes('Files')) return;
    event.preventDefault();
    target.dataset.drop = 'true';
  });
}
editor.addEventListener('dragleave', event => {
  const target = event.target.closest('[data-node=images]');
  if (target && !target.contains(event.relatedTarget)) delete target.dataset.drop;
});
editor.addEventListener('drop', event => {
  const target = event.target.closest('[data-node=images]');
  if (!target || !draft) return;
  event.preventDefault();
  delete target.dataset.drop;
  const personaId = draft.personaId;
  // 끌어다 놓은 목록은 이 이벤트가 끝나면 비워진다. 그래서 여기서 바로 읽기 시작하고, 결과만 나중에 쓴다.
  const collected = droppedImages(event.dataTransfer);
  collected.catch(() => {});
  void run(async () => importFiles(personaId, await collected, t('import.whereDrop')));
});
window.addEventListener('resize', scheduleWires);
window.addEventListener('scroll', scheduleWires, { passive: true });
const wireObserver = new ResizeObserver(scheduleWires);
for (const element of [workspace, editor, sidebar, $('#preview')]) wireObserver.observe(element);
window.addEventListener('beforeunload', event => {
  if (dirty() && !leaving) {
    event.preventDefault();
    event.returnValue = '';
  }
});

const params = new URLSearchParams(location.search);
void run(async () => {
  db = await openStorage();
  launcher = await detectLauncher();
  personal = await readLibrary(db);
  loadPreset(personal.library.presets[0]);
  status(t('status.ready'));
  render();
  void refreshStorage();
  if (params.get('tour') === '1') {
    // 새로고침하거나 언어를 바꿀 때 투어가 다시 시작되지 않게 주소에서 tour만 지운다.
    const url = new URL(location.href);
    url.searchParams.delete('tour');
    history.replaceState(null, '', url);
    await beginTour();
  } else if (params.get('demo') === '1') await openDemo();
});
