import { t } from './i18n.mjs';

export const blankLibrary = () => ({ personas: [], modules: [], presets: [], images: [] });
export const makeId = () => crypto.randomUUID();
export const coreFields = ['name', 'gender', 'pronouns', 'age', 'appearance', 'voice'];
export const companionFields = ['role', 'relationship', 'situation'];
export const label = {
  name: 'Name', gender: 'Gender', pronouns: 'Pronouns', age: 'Age',
  appearance: 'Appearance', voice: 'Voice', role: 'Role', relationship: 'Relationship',
  situation: 'Starting situation',
};

export function makePreset(persona) {
  return {
    id: makeId(), personaId: persona.id, name: '', botName: '', url: '', note: '', ageOverride: null,
    core: snapshot(persona), parts: [], imageId: null, role: '', relationship: '', situation: '',
  };
}

export function snapshot(persona) {
  return Object.fromEntries(coreFields.map(field => [field, persona[field]]));
}

export function assemble(preset) {
  if (!preset) return '';
  const core = coreFields.map(field => {
    const value = field === 'age' ? preset.ageOverride ?? preset.core.age : preset.core[field];
    return value.trim() ? `${label[field]}: ${value.trim()}` : '';
  }).filter(Boolean).join('\n');
  const modules = preset.parts.map(part => (part.override ?? part.body).trim());
  const companion = companionFields.filter(field => preset[field].trim())
    .map(field => `${label[field]}: ${preset[field].trim()}`).join('\n');
  return [core, ...modules, companion].filter(Boolean).join('\n\n');
}

export function pendingUpdates(library, preset) {
  const persona = library.personas.find(item => item.id === preset.personaId);
  const core = coreFields.filter(field => persona[field] !== preset.core[field]).map(field => ({
    label: t('field.' + field), before: preset.core[field], after: persona[field],
    local: field === 'age' ? preset.ageOverride : null,
    apply: () => { preset.core[field] = persona[field]; },
  }));
  const modules = preset.parts.flatMap(part => {
    const current = library.modules.find(item => item.id === part.moduleId);
    if (!current || current.archived || (current.body === part.body && current.title === part.title)) return [];
    return [{
      label: current.title, before: part.body, after: current.body, local: part.override,
      apply: () => { part.title = current.title; part.body = current.body; },
    }];
  });
  return [...core, ...modules];
}

// 예전 백업에는 봇 이름과 메모가 없다. 열 때 빈 값으로 채워 항상 같은 모양으로 쓴다.
export const withBotRecord = preset => ({ botName: '', note: '', ...preset });

export function safeUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

const isText = value => typeof value === 'string';
const nullableText = value => value === null || isText(value);
const optionalText = value => value === undefined || isText(value);
const hasText = (value, fields) => value && fields.every(field => isText(value[field]));
const nonempty = value => isText(value) && !!value.trim();
const modes = ['image/jpeg', 'image/png', 'image/webp'];
export const imageTypes = modes;

export function validateLibrary(library) {
  const invalid = () => { throw new Error(t('error.backupInvalid')); };
  if (!library) invalid();
  const indexes = Object.fromEntries(Object.keys(blankLibrary()).map(key => {
    if (!Array.isArray(library[key])) invalid();
    const index = new Map();
    for (const item of library[key]) {
      if (!item || !nonempty(item.id) || index.has(item.id)) invalid();
      index.set(item.id, item);
    }
    return [key, index];
  }));
  for (const persona of indexes.personas.values()) {
    if (!hasText(persona, coreFields) || !nonempty(persona.name) || !optionalText(persona.imageFolder)) invalid();
  }
  for (const module of indexes.modules.values()) {
    if (!hasText(module, ['title', 'body']) || !nonempty(module.title) ||
        typeof module.archived !== 'boolean' || !nullableText(module.parentId)) invalid();
    if (module.parentId !== null) {
      const parent = indexes.modules.get(module.parentId);
      if (parent?.parentId !== null || (parent.archived && !module.archived)) invalid();
    }
  }
  const counts = new Map();
  for (const image of indexes.images.values()) {
    if (!hasText(image, ['label', 'note']) || !indexes.personas.has(image.personaId) ||
        typeof image.archived !== 'boolean' || !modes.includes(image.type) || !optionalText(image.sourceKey)) invalid();
    if (!image.archived) counts.set(image.personaId, (counts.get(image.personaId) ?? 0) + 1);
  }
  if ([...counts.values()].some(count => count > 50)) invalid();
  for (const preset of indexes.presets.values()) {
    if (!hasText(preset, ['name', 'url', ...companionFields]) || !nonempty(preset.name) ||
        !hasText(preset.core, coreFields) || !nonempty(preset.core.name) ||
        !indexes.personas.has(preset.personaId) || !nullableText(preset.ageOverride) ||
        (preset.url && !safeUrl(preset.url)) || !optionalText(preset.botName) || !optionalText(preset.note) ||
        !Array.isArray(preset.parts) ||
        (preset.imageId !== null && indexes.images.get(preset.imageId)?.personaId !== preset.personaId)) invalid();
    const selected = new Set();
    for (const part of preset.parts) {
      if (!hasText(part, ['moduleId', 'title', 'body']) || !indexes.modules.has(part.moduleId) ||
          selected.has(part.moduleId) || !nullableText(part.override)) invalid();
      selected.add(part.moduleId);
    }
  }
}
