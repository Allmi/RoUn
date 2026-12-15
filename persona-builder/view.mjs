import { companionFields, pendingUpdates, safeUrl } from './model.mjs';
import { t } from './i18n.mjs';

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export const button = (text, action, id = '', attributes = '') =>
  `<button type="button" data-action="${action}" data-id="${escape(id)}" ${attributes}>${escape(text)}</button>`;
export const field = (name, title, value = '', multiline = false, attributes = '') =>
  `<label class="field"><span>${escape(title)}</span>${multiline
    ? `<textarea name="${name}" rows="3" ${attributes}>\n${escape(value)}</textarea>`
    : `<input name="${name}" value="${escape(value)}" ${attributes}>`}</label>`;
export const option = (value, title, selected) =>
  `<option value="${escape(value)}"${selected ? ' selected' : ''}>${escape(title)}</option>`;
export const select = (name, title, options) => `<label class="field"><span>${title}</span><select name="${name}">${options}</select></label>`;

export function renderSidebar(container, library, draft, demo) {
  container.innerHTML = `
    <div class="section-title"><h2>${t('sidebar.presets')}</h2>${button(t('preset.new'), 'new-preset', '', library.personas.length ? '' : 'disabled')}</div>
    <div class="stack">
      ${field('filter', t('preset.filter'), '', false, 'type="search"')}
      <div class="preset-list"></div>
    </div>
    <section class="section stack"><h3>${t('sidebar.core')}</h3>
      ${library.personas.map(persona => button(persona.name, 'edit-persona', persona.id)).join('')}
      ${button(t('persona.add'), 'add-persona')}
    </section>
    <section class="section stack"><h3>${t('sidebar.modules')}</h3>${button(t('module.add'), 'add-module')}
      ${library.modules.some(module => module.archived) ? button(t('module.archived'), 'archived-modules') : ''}</section>
    ${demo ? `<section class="section stack"><p>${t('demo.workspace')}</p>${button(t('demo.copy'), 'copy-demo')}</section>` : ''}
  `;
  renderPresetList(container.querySelector('.preset-list'), library, draft, '');
}

export function renderPresetList(container, library, draft, query) {
  const term = query.trim().toLowerCase();
  const matches = library.presets.filter(preset => [preset.name, preset.botName ?? '', preset.url, preset.note ?? ''].some(value => value.toLowerCase().includes(term)));
  container.innerHTML = matches.map(preset => `<button type="button" data-action="open-preset" data-id="${escape(preset.id)}"
    aria-current="${preset.id === draft?.id}"><span>${escape(preset.name)}</span>${preset.botName
      ? `<small class="bot-name">${escape(preset.botName)}</small>` : ''}</button>`).join('') || `<small>${t('preset.none')}</small>`;
}

function moduleRow(module, selected, child, active) {
  return `<div class="module-part${child ? ' child' : ''}">
    <label class="check"><input type="checkbox" data-module-id="${escape(module.id)}"
      ${selected ? 'checked' : ''} ${active && (module.body.trim() || selected) ? '' : 'disabled'}>${escape(module.title)}</label>
    ${button(t('common.edit'), 'edit-module', module.id, `aria-label="${escape(t('module.editAria', { title: module.title }))}"`)}
  </div>`;
}

export function renderModuleList(container, library, draft, query, pickedOnly, openGroups) {
  const selected = new Set(draft?.parts.map(part => part.moduleId));
  const text = query.trim().toLowerCase();
  const matches = module => (!pickedOnly || selected.has(module.id)) &&
    (!text || [module.title, module.body].some(value => value.toLowerCase().includes(text)));
  const active = library.modules.filter(module => !module.archived);
  const roots = active.filter(module => module.parentId === null);
  container.innerHTML = roots.map(root => {
    const children = active.filter(module => module.parentId === root.id);
    const ownMatch = matches(root);
    const rows = children.filter(child => matches(child) || (text && ownMatch && (!pickedOnly || selected.has(child.id))));
    if (!ownMatch && !rows.length) return '';
    if (!children.length) return moduleRow(root, selected.has(root.id), false, draft);
    const open = openGroups.has(root.id) || !!text || pickedOnly;
    return `<details class="module-group" data-group="${escape(root.id)}" ${open ? 'open' : ''}>
      <summary>${escape(root.title)}</summary><div class="stack module-content">
        ${ownMatch ? moduleRow(root, selected.has(root.id), false, draft) : ''}
        ${rows.map(child => moduleRow(child, selected.has(child.id), true, draft)).join('')}
      </div></details>`;
  }).join('') || `<small>${t('module.none')}</small>`;
}

export function renderSelected(container, library, draft) {
  container.innerHTML = draft?.parts.map((part, index) => {
    const archived = library.modules.find(module => module.id === part.moduleId)?.archived;
    return `<article class="ordered-part stack">
      <div class="item-line"><strong>${escape(part.title)}</strong>${archived ? `<small>${t('part.archived')}</small>` : ''}</div>
      <div class="part-body">${escape(part.override ?? part.body) || `<small>${t('part.emptyOverride')}</small>`}</div>
      <div class="actions">
        ${button(t('part.up'), 'up', part.moduleId, index ? '' : 'disabled')}
        ${button(t('part.down'), 'down', part.moduleId, index < draft.parts.length - 1 ? '' : 'disabled')}
        ${button(t('part.override'), 'override', part.moduleId)}
        ${button(t('part.remove'), 'remove-part', part.moduleId)}
      </div></article>`;
  }).join('') || `<small>${t('part.none')}</small>`;
}

const node = (id, tone, title, tag, body, { port = true } = {}) => `
  <section class="node" data-node="${id}" data-tone="${tone}">
    <header class="node-head"><h3>${title}</h3><span class="tag">${tag}</span>
      ${port ? `<i class="port" data-port="${id}" data-tone="${tone}" aria-hidden="true"></i>` : ''}</header>
    <div class="node-body stack">${body}</div>
  </section>`;

function imageNode(library, draft, folderName, launcher) {
  const persona = library.personas.find(item => item.id === draft.personaId);
  const all = library.images.filter(image => image.personaId === draft.personaId);
  const shown = all.filter(image => !image.archived || image.id === draft.imageId);
  const active = all.filter(image => !image.archived).length;
  const cards = shown.map(image => {
    const name = image.label || t('image.untitled');
    return `<div class="thumb">
      <button type="button" class="pick" data-action="pick-image" data-id="${escape(image.id)}"
        aria-pressed="${image.id === draft.imageId}" aria-label="${escape(t('image.pickAria', { name }))}"><img data-image="${escape(image.id)}" alt="" loading="lazy" decoding="async" draggable="false"></button>
      <span class="cap">${escape(name)}${image.archived ? escape(t('image.archivedMark')) : ''}</span>
      ${button(t('common.edit'), 'edit-image', image.id, `class="mini" aria-label="${escape(t('image.editAria', { name }))}"`)}
    </div>`;
  }).join('');
  const room = active < 50;
  return node('images', 'green', t('image.title'), t('image.count', { n: active }), `
    <div class="image-grid">${cards || `<p class="empty">${t('image.empty')}</p>`}</div>
    ${shown.length ? `<small>${t('image.hint')}</small>` : ''}
    <div class="actions">
      <label class="button-like${room ? '' : ' is-disabled'}">${t('image.add')}
        <input type="file" name="upload" data-persona="${escape(draft.personaId)}" accept="image/*" multiple hidden ${room ? '' : 'disabled'}></label>
      ${button(t('image.importFolder'), 'import-folder', draft.personaId, room ? '' : 'disabled')}
      ${folderName ? button(t('image.rescan', { name: folderName }), 'rescan-folder', draft.personaId, room ? '' : 'disabled') : ''}
      ${button(t('image.gallery'), 'gallery', draft.personaId)}
    </div>
    <section class="stack folder-path">
      <label class="field"><span>${t('image.folderPath')}</span>
        <input name="imageFolder" data-persona="${escape(draft.personaId)}" value="${escape(persona?.imageFolder ?? '')}"
          placeholder="${escape(t('image.folderPlaceholder'))}" spellcheck="false"></label>
      ${launcher ? `<div class="actions">${button(t('image.openFolder'), 'open-image-folder', draft.personaId)}
        ${button(t('image.browseFolder'), 'browse-image-folder', draft.personaId)}</div>`
        : isLocalHost() ? `<small>${escape(t('image.launcherHint'))}</small>` : ''}
    </section>
    <small>${t('image.dropHint')}</small>
    <small id="storage-usage" class="storage-usage"></small>`);
}

export function renderEditor(container, library, draft, folderName = '', launcher = false) {
  const changes = draft ? pendingUpdates(library, draft).length : 0;
  const core = draft?.core;
  const nodes = [];
  if (draft) {
    nodes.push(node('preset', 'ink', t('node.preset'), t('node.presetTag'), `
      <div class="item-line"><strong>${escape(core.name)}</strong><small id="dirty"></small></div>
      ${field('name', t('preset.name'), draft.name, false, 'required')}
      <div class="actions">
        ${button(t('preset.save'), 'save', '', 'class="primary"')}
        ${button(t('preset.duplicate'), 'duplicate', '', library.presets.some(preset => preset.id === draft.id) ? '' : 'disabled')}
        ${changes ? button(t('preset.updates', { n: changes }), 'updates') : ''}
      </div>`, { port: false }));
    nodes.push(node('core', 'purple', t('sidebar.core'), t('core.tag'), `
      <dl class="core-sheet">${['gender', 'pronouns', 'appearance', 'voice'].filter(key => core[key]).map(key =>
        `<div><dt>${t('field.' + key)}</dt><dd>${escape(core[key])}</dd></div>`).join('') || `<small>${t('core.empty')}</small>`}</dl>
      <label class="check"><input name="use-core-age" type="checkbox" ${draft.ageOverride === null ? 'checked' : ''}>${t('core.useAge')}</label>
      ${field('ageOverride', t('core.presetAge'), draft.ageOverride ?? core.age, false, draft.ageOverride === null ? 'disabled' : '')}
      ${button(t('core.edit'), 'edit-persona', draft.personaId)}`));
  }
  nodes.push(node('modules', 'blue', t('sidebar.modules'), draft ? t('modules.selected', { n: draft.parts.length }) : t('modules.tag'), `
    ${field('module-query', t('modules.search'), '', false, 'type="search"')}
    ${draft ? `<label class="check"><input type="checkbox" name="picked-only">${t('modules.pickedOnly')}</label>` : ''}
    <div id="module-list" class="stack"></div>
    ${draft ? `<h4>${t('modules.order')}</h4><div id="selected" class="stack"></div>` : ''}`, { port: !!draft }));
  if (draft) {
    nodes.push(node('setup', 'orange', t('setup.title'), t('setup.tag'),
      companionFields.map((fieldName, index) => field(fieldName, t(`setup.${fieldName}`), draft[fieldName], true)).join('')));
    nodes.push(node('record', 'gray', t('record.title'), t('record.tag'), `
      ${field('botName', t('record.botName'), draft.botName, false, `placeholder="${escape(t('record.botNamePh'))}"`)}
      ${field('url', t('record.url'), draft.url, false, 'type="url" placeholder="https://"')}
      <a id="companion-link" target="_blank" rel="noopener noreferrer" ${safeUrl(draft.url) ? `href="${escape(safeUrl(draft.url))}"` : 'hidden'}>${t('record.openLink')}</a>
      ${field('note', t('record.note'), draft.note, true, `placeholder="${escape(t('record.notePh'))}"`)}
      <small>${t('record.hint')}</small>`, { port: false }));
    nodes.push(imageNode(library, draft, folderName, launcher));
  }
  container.innerHTML = `<div class="canvas-title"><h2>${t('editor.title')}</h2></div>
    ${draft ? '' : `<p>${t('editor.empty')}</p>`}
    <div class="nodes">${nodes.join('')}</div>`;
}

export function coreInputs(persona) {
  const choices = [['', t('core.custom')], ['Woman', t('core.woman')], ['Man', t('core.man')], ['Non-binary', t('core.nonbinary')]];
  return select('core-choice', t('core.choice'), choices.map(([value, title]) => option(value, title, !value)).join('')) +
    Object.keys(persona).filter(key => ['name', 'gender', 'pronouns', 'age', 'appearance', 'voice'].includes(key))
      .map(key => field(key, t('field.' + key), persona[key], ['appearance', 'voice'].includes(key), key === 'name' ? 'required' : '')).join('');
}

// 웹에 올린 판(GitHub Pages 등)에는 실행기가 없어 .bat 안내가 헷갈리므로, 내 컴퓨터 주소일 때만 보인다.
function isLocalHost() {
  return ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
}
