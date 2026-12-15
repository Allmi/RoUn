import { blankLibrary, makeId, makePreset } from './model.mjs';
import { optimizeImage } from './storage.mjs';
import { t } from './i18n.mjs';

async function sampleImage(background, foreground, mark) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 320;
  const context = canvas.getContext('2d');
  context.fillStyle = background;
  context.fillRect(0, 0, 320, 320);
  context.strokeStyle = foreground;
  context.lineWidth = 4;
  context.beginPath();
  context.arc(160, 160, 109, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = foreground;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '600 100px Georgia';
  context.fillText(mark, 160, 166);
  const source = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  return optimizeImage(source);
}

export async function makeDemo() {
  const library = blankLibrary();
  const persona = {
    id: makeId(), name: 'Rowan Vale', age: '29', gender: '', pronouns: 'they/them',
    appearance: 'Dark brows, an angular face, and watchful gray eyes.',
    voice: 'A low, steady voice with dry humor.',
  };
  library.personas.push(persona);
  const modern = { ...makePreset(persona), name: t('demo.modern.name'), botName: t('demo.modern.bot'), url: 'https://example.com/night-radio',
    note: t('demo.modern.note'),
    role: 'Producer at a late-night radio station.', relationship: 'The host and Rowan are coworkers.',
    situation: 'The station phone rings during the last song of the broadcast.' };
  const fantasy = { ...makePreset(persona), name: t('demo.fantasy.name'), botName: t('demo.fantasy.bot'),
    role: 'A mountain guide on the winter patrol.', relationship: 'The patrol leader trusts Rowan to find the way back.',
    situation: 'Fresh tracks cross the pass as the snow starts falling.' };
  const group = { id: makeId(), parentId: null, title: t('demo.module.wolf'), body: 'Rowan is an arctic wolf demi-human.', archived: false };
  const parts = [
    { title: t('demo.module.look'), body: 'Rowan has white wolf ears and a thick, pale tail.' },
    { title: t('demo.module.power'), body: 'Rowan can follow a scent trail through falling snow.' },
  ].map(part => ({ ...part, id: makeId(), parentId: group.id, archived: false }));
  library.modules.push(group, ...parts);
  fantasy.parts = [group, parts[0]].map(module => ({
    moduleId: module.id, title: module.title, body: module.body, override: null,
  }));
  library.presets.push(modern, fantasy);
  const images = await Promise.all([sampleImage('#243a58', '#d7e8fc', 'R'), sampleImage('#cbe1ec', '#203f54', 'R')]);
  const files = new Map();
  for (const [index, preset] of library.presets.entries()) {
    const id = makeId();
    const file = images[index];
    preset.imageId = id;
    library.images.push({ id, personaId: persona.id, label: preset.name, note: '', archived: false, type: file.full.type });
    files.set(id, file);
  }
  // 갤러리에 여러 장이 있는 모습을 보여 주려고 프리셋에 연결하지 않은 이미지도 둔다.
  const extras = await Promise.all([['#3b3347', '#f0e4ff', '1', t('demo.image.neutral')], ['#e8d9c5', '#4a3622', '2', t('demo.image.smile')],
    ['#2f4a42', '#d9f3e8', '3', t('demo.image.profile')]].map(async ([background, foreground, mark, name]) =>
    ({ name, file: await sampleImage(background, foreground, mark) })));
  for (const { name, file } of extras) {
    const id = makeId();
    library.images.push({ id, personaId: persona.id, label: name, note: '', archived: false, type: file.full.type });
    files.set(id, file);
  }
  return { library, files };
}
