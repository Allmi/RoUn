// 한·영 사전. 언어는 주소의 ?lang=en 으로만 정한다(localStorage를 쓰지 않는다).
// 한국어 값은 예전 화면 글자를 그대로 옮긴 것이다. 키는 점 표기로 평평하게 둔다.
// 자리 표시: {name}은 vars로 바꾸고, {n|단수|복수}는 n이 1이면 앞쪽을 쓴다(영어 복수형용).
const ko = {
  // 페이지 틀
  'meta.description': '하나의 캐릭터를 여러 봇에서 쓸 수 있도록 페르소나를 조합하고 저장하는 로컬 도구',
  'rail.aria': '도구',
  'rail.demo': '예시',
  'rail.demoTitle': '예시 작업공간',
  'rail.mine': '내 것',
  'rail.mineTitle': '내 라이브러리로 돌아가기',
  'rail.export': '백업',
  'rail.exportTitle': 'JSON 백업 내려받기',
  'rail.import': '복원',
  'rail.importTitle': '백업 복원',
  'rail.guide': '사용법',
  'rail.guideTitle': '사용법 투어 보기',
  'rail.lang': 'EN',
  'rail.langTitle': '영어판으로 보기',
  'top.tagline': '같은 캐릭터, 봇마다 다른 설정.',
  'status.opening': '라이브러리를 여는 중입니다.',
  'status.ready': '페르소나는 이 브라우저에 저장됩니다.',
  'welcome.title': '첫 페르소나를 만들어 보세요',
  'welcome.body': '현대물과 판타지 예시를 오가며 어떤 설정이 복사되는지 확인하거나, 내 캐릭터로 시작할 수 있어요.',
  'welcome.demo': '예시로 시작',
  'welcome.persona': '페르소나 만들기',
  'sidebar.aria': '프리셋과 라이브러리',
  'mobile.aria': '작업 화면',
  'mobile.edit': '편집',
  'mobile.preview': '미리보기',
  'editor.title': '프리셋 편집',
  'editor.empty': '페르소나를 추가하거나 프리셋을 선택하세요.',
  'preview.title': '복사할 페르소나',
  'preview.tag': '출력',
  'preview.label': '조립된 텍스트',
  'preview.placeholder': '프리셋을 선택하거나 새로 만드세요.',
  'preview.copy': '페르소나 복사',
  'preview.copied': '페르소나를 복사했습니다.',
  'preview.selected': '텍스트를 선택했습니다. 기기의 복사 기능을 사용해 주세요.',

  // 공통
  'common.save': '저장',
  'common.cancel': '취소',
  'common.close': '닫기',
  'common.edit': '편집',
  'common.restore': '복원',
  'common.none': '없음',
  'common.unsaved': '저장하지 않은 변경',
  'error.generic': '작업을 완료하지 못했습니다.',

  // 항목 이름 (화면 표시용. 복사 본문의 영어 라벨은 model.mjs의 label이 따로 쓴다)
  'field.name': 'Name',
  'field.gender': 'Gender',
  'field.pronouns': 'Pronouns',
  'field.age': 'Age',
  'field.appearance': 'Appearance',
  'field.voice': 'Voice',

  // 사이드바
  'sidebar.presets': '프리셋',
  'sidebar.core': '페르소나 코어',
  'sidebar.modules': '공용 모듈',
  'preset.new': '새 프리셋',
  'preset.filter': '프리셋 이름, 봇 이름 또는 링크',
  'preset.none': '표시할 프리셋이 없습니다.',
  'persona.add': '페르소나 추가',
  'module.add': '모듈 추가',
  'module.archived': '보관한 모듈',
  'demo.workspace': '예시 작업공간',
  'demo.copy': '내 라이브러리에 예시 복사',

  // 노드: 프리셋
  'node.preset': '프리셋',
  'node.presetTag': '이 봇용 설정',
  'preset.name': '프리셋 이름',
  'preset.save': '프리셋 저장',
  'preset.duplicate': '복제',
  'preset.updates': '공용 설정 변경됨 ({n})',
  'preset.saved': '저장됨',
  'preset.fresh': '새 프리셋',
  'preset.copySuffix': ' 복사본',

  // 노드: 코어
  'core.tag': '코어',
  'core.empty': '코어 설명이 비어 있어요.',
  'core.useAge': '코어 나이 사용',
  'core.presetAge': '이번 프리셋 나이',
  'core.edit': '코어 편집',
  'core.choice': '성별·대명사 빠른 입력',
  'core.custom': '직접 입력',
  'core.woman': 'Woman · she/her',
  'core.man': 'Man · he/him',
  'core.nonbinary': 'Non-binary · they/them',

  // 노드: 모듈
  'modules.tag': '모듈',
  'modules.selected': '{n}개 선택',
  'modules.search': '모듈 검색',
  'modules.pickedOnly': '선택한 항목만 보기',
  'modules.order': '출력 순서',
  'module.editAria': '{title} 편집',
  'module.none': '표시할 공용 모듈이 없습니다.',
  'part.archived': '보관된 파츠',
  'part.emptyOverride': '이 프리셋에서 본문을 비웠습니다.',
  'part.up': '위로',
  'part.down': '아래로',
  'part.override': '이 프리셋에서 편집',
  'part.remove': '빼기',
  'part.none': '선택한 파츠가 없습니다.',

  // 노드: 이번 봇 설정
  'setup.title': '이번 봇 설정',
  'setup.tag': '설정',
  'setup.role': '역할',
  'setup.relationship': '관계',
  'setup.situation': '시작 상황',

  // 노드: 봇 기록
  'record.title': '이 페르소나를 쓴 봇',
  'record.tag': '기록용',
  'record.botName': '봇 이름',
  'record.botNamePh': '예: 야간 라디오',
  'record.url': '봇 링크',
  'record.openLink': '봇 링크 열기',
  'record.note': '메모',
  'record.notePh': '언제부터, 어떤 설정으로 썼는지',
  'record.hint': '기록용이라 복사되는 페르소나 본문에는 들어가지 않아요.',

  // 노드: 이미지
  'image.title': '페르소나 이미지',
  'image.count': '{n} / 50장',
  'image.untitled': '이름 없는 이미지',
  'image.archivedMark': ' (보관됨)',
  'image.pickAria': '{name} 대표 이미지로 선택',
  'image.editAria': '{name} 라벨·메모 편집',
  'image.empty': '아직 등록한 이미지가 없어요. 여러 장을 한 번에 올릴 수 있어요.',
  'image.hint': '이미지를 누르면 이 프리셋의 대표 이미지가 되고, 한 번 더 누르면 해제돼요.',
  'image.add': '이미지 추가',
  'image.importFolder': '폴더에서 불러오기',
  'image.rescan': "'{name}' 다시 읽기",
  'image.gallery': '갤러리 관리',
  'image.folderPath': '이미지 폴더 경로 (기록용)',
  'image.folderPlaceholder': '예: C:\\Pictures\\Rowan',
  'image.openFolder': '탐색기에서 열기',
  'image.browseFolder': '폴더 찾아보기',
  'image.launcherHint': '탐색기에서 폴더를 열려면 `start-persona-builder.bat`로 앱을 켜 주세요.',
  'image.dropHint': '이미지나 폴더를 이 칸에 끌어다 놓아도 돼요. 불러온 이미지는 이 브라우저에 압축해서 저장되고, 원본 파일은 건드리지 않아요.',
  'image.cover': '대표 이미지',
  'image.download': '이미지 다운로드',
  'image.openFail': '이미지를 열 수 없습니다.',
  'image.fileMissing': '저장된 이미지 파일을 찾을 수 없습니다.',

  // 저장 공간
  'storage.used': '브라우저 저장 공간 {used} 사용 / 약 {quota} 가능',
  'storage.kept': ' · 지워지지 않게 보존 중',
  'storage.notKept': ' · 공간이 모자라면 브라우저가 지울 수 있으니 백업을 받아 두세요',

  // 저장·전환
  'error.presetName': '프리셋 이름을 입력해 주세요.',
  'error.botUrl': '봇 주소에는 http:// 또는 https:// URL을 입력해 주세요.',
  'status.savedDemo': '예시 프리셋을 저장했습니다.',
  'status.saved': '프리셋을 저장했습니다.',
  'unsaved.body': '현재 프리셋의 변경 사항을 어떻게 처리할까요?',
  'unsaved.save': '저장하고 계속',
  'unsaved.discard': '변경 취소하고 계속',

  // 대화상자: 페르소나 코어
  'persona.edit': '페르소나 코어 편집',
  'error.personaName': '페르소나 이름을 입력해 주세요.',
  'status.personaSaved': '페르소나 코어를 저장했습니다.',
  'preset.start': '편집 시작',

  // 대화상자: 모듈
  'module.editTitle': '공용 모듈 편집',
  'module.addTitle': '공용 모듈 추가',
  'module.hasChildren': '하위 파츠가 있는 모듈은 상위에 둡니다.',
  'module.parent': '상위 모듈',
  'module.name': '모듈 이름',
  'module.body': '출력 본문',
  'module.archive': '모듈 보관',
  'error.moduleName': '모듈 이름을 입력해 주세요.',
  'status.moduleSaved': '공용 모듈을 저장했습니다.',
  'status.moduleArchived': '모듈을 보관했습니다. 기존 프리셋에서 저장 당시 본문을 사용할 수 있습니다.',
  'status.moduleRestored': '공용 모듈을 복원했습니다.',
  'module.restoreParentFirst': '상위 모듈을 먼저 복원하세요',
  'override.body': '이 프리셋의 복사 결과에 적용됩니다.',
  'override.reset': '저장된 공용 본문 사용',

  // 대화상자: 공용 설정 변경 검토
  'review.title': '공용 설정 변경 검토',
  'review.before': '기존',
  'review.after': '변경',
  'review.empty': '(빈 값)',
  'review.local': '프리셋 전용 값이 적용되어 있습니다.',
  'review.apply': '선택한 변경 적용',

  // 대화상자: 갤러리·이미지
  'gallery.title': '페르소나 갤러리',
  'gallery.inUse': '사용 중인 이미지 {n} / 50장',
  'gallery.showActive': '사용 중인 이미지 보기',
  'gallery.showArchived': '보관한 이미지 보기',
  'gallery.editLabel': '라벨·메모 편집',
  'gallery.none': '표시할 이미지가 없습니다.',
  'image.editTitle': '이미지 라벨·메모 편집',
  'image.label': '라벨',
  'image.note': '메모',
  'image.keepArchived': '보관 상태로 두기',
  'image.deleteInfo': '보관한 이미지를 브라우저에서 완전히 지워 공간을 비웁니다. 되돌릴 수 없어요.',
  'image.deleteBlocked': '프리셋의 대표 이미지로 쓰는 중이라 완전히 삭제할 수 없어요.',
  'image.deleteNow': '완전히 삭제',
  'image.deleteTitle': '이미지 완전히 삭제',
  'image.deleteBody': "'{name}'를 이 브라우저에서 완전히 지웁니다.",
  'image.deleteWarn': '되돌릴 수 없어요. 필요하면 먼저 JSON 백업을 받아 두세요.',
  'error.imageRestoreFull': '갤러리에 빈자리를 만든 뒤 이 이미지를 복원해 주세요.',
  'error.imageDelete': '보관했고 어느 프리셋도 쓰지 않는 이미지만 완전히 삭제할 수 있어요.',
  'status.imageDeleted': '이미지를 완전히 삭제했습니다.',

  // 이미지 불러오기
  'import.saving': '이미지를 저장하는 중입니다. ({i} / {total})',
  'import.saved': '{where}이미지 {n}장을 저장했습니다.',
  'import.duplicate': '이미 있는 {n}장은 건너뛰었어요.',
  'import.full': '{limit}장이 가득 차서 {n}장은 넣지 못했어요.',
  'import.tooLarge': '40MB가 넘는 {n}장은 건너뛰었어요.',
  'import.failed': '열 수 없는 {n}장({names}{more})은 건너뛰었어요.',
  'import.more': ' 등',
  'import.truncated': '폴더가 커서 이미지 {n}개까지만 살펴봤어요.',
  'import.error': '그다음 저장은 실패했어요: {error}',
  'import.whereFolder': '폴더에서 ',
  'import.whereFolderNamed': "'{name}' 폴더에서 ",
  'import.whereDrop': '끌어다 놓은 곳에서 ',
  'error.noImages': '불러올 이미지 파일이 없어요. JPEG, PNG, WebP 등의 이미지가 있는 폴더를 골라 주세요.',
  'error.noRescanFolder': '다시 읽을 폴더가 없어요. 먼저 폴더에서 불러오기를 눌러 주세요.',
  'error.folderDenied': '이 폴더를 읽을 권한이 없어요.',

  // 이미지 폴더 경로·실행기
  'status.folderPathSaved': '이미지 폴더 경로를 기록했습니다.',
  'status.folderPathCleared': '이미지 폴더 경로를 지웠습니다.',
  'status.folderOpened': '탐색기에서 폴더를 열었습니다.',
  'status.folderPicking': '폴더 선택 창을 띄웠습니다. 작업 표시줄에서 창을 찾아 주세요.',
  'status.folderNotPicked': '폴더를 고르지 않았습니다.',
  'server.bad-request': '폴더 경로를 입력해 주세요.',
  'server.not-absolute': '드라이브 글자부터 시작하는 전체 경로를 입력해 주세요. 예: C:\\Pictures\\Rowan',
  'server.no-folder': '이 경로에 폴더가 없어요.',
  'server.too-large': '요청이 너무 커요.',
  'server.forbidden': '허용되지 않은 요청입니다.',
  'server.unknown': '없는 기능입니다.',
  'server.open-failed': '폴더를 열지 못했어요. ({detail})',
  'server.failed': '실행기가 요청을 처리하지 못했어요.',

  // 예시·복원·백업
  'status.demoOpened': '현대물과 판타지 프리셋을 번갈아 열어 보세요.',
  'status.backToMine': '내 라이브러리로 돌아왔습니다.',
  'status.demoCopied': '예시를 내 라이브러리에 복사했습니다.',
  'restore.title': '라이브러리 복원',
  'restore.counts': '페르소나 {p}개, 모듈 {m}개, 프리셋 {s}개, 이미지 {i}장',
  'restore.current': '현재 · {counts}',
  'restore.backup': '백업 · {counts}',
  'restore.warn': '현재 라이브러리 전체를 백업 내용으로 교체합니다.',
  'restore.apply': '백업으로 교체',
  'status.restored': '프리셋과 이미지를 복원했습니다.',
  'status.backupSavedOnly': '저장된 라이브러리로 백업했습니다. 편집 중인 변경은 프리셋에 저장해 주세요.',
  'status.backupDone': '백업을 다운로드했습니다.',

  // 저장소·모델 오류
  'error.otherTabOpen': '이 앱을 열어 둔 다른 탭을 닫고 다시 시도해 주세요.',
  'error.otherTabSaved': '다른 탭에서 라이브러리를 저장했습니다. 다른 탭을 확인하고 이 탭을 새로고침해 주세요.',
  'error.quota': '브라우저 저장 공간이 모자라요. 백업을 받은 뒤, 보관한 이미지를 완전히 삭제해 공간을 비워 주세요.',
  'error.saveFailed': '저장에 실패했습니다.',
  'error.backupImageMissing': '백업할 이미지 파일을 찾을 수 없습니다.',
  'error.backupBadImage': '백업에 잘못된 이미지가 있습니다.',
  'error.backupVersion': '지원하는 v1 백업 파일을 선택해 주세요.',
  'error.backupNoFiles': '백업에 필요한 이미지 파일이 없습니다.',
  'error.backupBadLinks': '백업의 이미지 연결이 올바르지 않습니다.',
  'error.backupInvalid': '백업 데이터의 형식이나 연결이 올바르지 않습니다.',
  'error.compress': '이미지를 압축하지 못했습니다.',
  'error.imageFormat': '이 이미지 형식은 저장할 수 없습니다.',

  // 예시 작업공간의 이름과 메모
  'demo.modern.name': '현대물 · 야간 라디오',
  'demo.modern.bot': '야간 라디오 (예시 봇)',
  'demo.modern.note': '3월 말에 새로 시작. 방송국 동료 설정으로 플레이 중.',
  'demo.fantasy.name': '판타지 · 설원 순찰',
  'demo.fantasy.bot': '설원 순찰대 (예시 봇)',
  'demo.module.wolf': '북극늑대',
  'demo.module.look': '가변 외형',
  'demo.module.power': '종족 능력',
  'demo.image.neutral': '무표정',
  'demo.image.smile': '웃는 얼굴',
  'demo.image.profile': '옆모습',

  // 사용법 투어
  'tour.title': '사용법',
  'tour.count': '{n} / {total}',
  'tour.prev': '이전',
  'tour.next': '다음',
  'tour.finish': '끝내기',
  'tour.skip': '건너뛰기',
  'tour.1': '봇마다 프리셋을 하나씩 만들어요. 같은 캐릭터라도 봇에 맞는 설정만 담아요.',
  'tour.2': '어느 세계관에서도 같은 이름·외모·말투는 코어에 둬요.',
  'tour.3': '세계관마다 다른 설정은 공용 모듈에서 골라요. 판타지에만 늑대 귀를 넣는 식이에요.',
  'tour.4': '이 봇에서의 역할·관계·시작 상황을 적어요.',
  'tour.5': '어느 봇에 썼는지 링크와 메모를 남겨요. 복사되는 글에는 들어가지 않아요.',
  'tour.6': '이미지를 여러 장 올리고, 눌러서 이 프리셋의 대표 이미지를 골라요. 폴더째 끌어다 놓아도 돼요.',
  'tour.7': '선으로 이어진 내용만 모여 여기서 한 번에 복사돼요. 소스팬 페르소나 칸에 붙여 넣으세요.',
};

const en = {
  // Page frame
  'meta.description': 'A local tool for combining and saving personas so one character can be used across many bots',
  'rail.aria': 'Tools',
  'rail.demo': 'Sample',
  'rail.demoTitle': 'Sample workspace',
  'rail.mine': 'Mine',
  'rail.mineTitle': 'Back to my library',
  'rail.export': 'Backup',
  'rail.exportTitle': 'Download a JSON backup',
  'rail.import': 'Restore',
  'rail.importTitle': 'Restore from a backup',
  'rail.guide': 'Guide',
  'rail.guideTitle': 'Take the guided tour',
  'rail.lang': '한',
  'rail.langTitle': '한국어로 보기',
  'top.tagline': 'Same character, different setup for every bot.',
  'status.opening': 'Opening your library…',
  'status.ready': 'Personas are stored in this browser.',
  'welcome.title': 'Create your first persona',
  'welcome.body': 'Switch between the modern and fantasy samples to see what gets copied, or start with your own character.',
  'welcome.demo': 'Start with the sample',
  'welcome.persona': 'Create a persona',
  'sidebar.aria': 'Presets and library',
  'mobile.aria': 'Workspace view',
  'mobile.edit': 'Edit',
  'mobile.preview': 'Preview',
  'editor.title': 'Edit preset',
  'editor.empty': 'Add a persona or pick a preset.',
  'preview.title': 'Persona to copy',
  'preview.tag': 'Output',
  'preview.label': 'Assembled text',
  'preview.placeholder': 'Pick a preset or create a new one.',
  'preview.copy': 'Copy persona',
  'preview.copied': 'Copied the persona.',
  'preview.selected': 'Selected the text. Use your device’s copy command.',

  // Common
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.edit': 'Edit',
  'common.restore': 'Restore',
  'common.none': 'None',
  'common.unsaved': 'Unsaved changes',
  'error.generic': 'Couldn’t finish that.',

  // Field names (on screen only; the English labels in the copied text come from model.mjs)
  'field.name': 'Name',
  'field.gender': 'Gender',
  'field.pronouns': 'Pronouns',
  'field.age': 'Age',
  'field.appearance': 'Appearance',
  'field.voice': 'Voice',

  // Sidebar
  'sidebar.presets': 'Presets',
  'sidebar.core': 'Persona core',
  'sidebar.modules': 'Shared modules',
  'preset.new': 'New preset',
  'preset.filter': 'Preset name, bot name, or link',
  'preset.none': 'No presets to show.',
  'persona.add': 'Add a persona',
  'module.add': 'Add a module',
  'module.archived': 'Archived modules',
  'demo.workspace': 'Sample workspace',
  'demo.copy': 'Copy the sample to my library',

  // Node: preset
  'node.preset': 'Preset',
  'node.presetTag': 'For this bot',
  'preset.name': 'Preset name',
  'preset.save': 'Save preset',
  'preset.duplicate': 'Duplicate',
  'preset.updates': 'Shared settings changed ({n})',
  'preset.saved': 'Saved',
  'preset.fresh': 'New preset',
  'preset.copySuffix': ' (copy)',

  // Node: core
  'core.tag': 'Core',
  'core.empty': 'The core description is empty.',
  'core.useAge': 'Use the core age',
  'core.presetAge': 'Age for this preset',
  'core.edit': 'Edit core',
  'core.choice': 'Quick gender and pronouns',
  'core.custom': 'Type my own',
  'core.woman': 'Woman · she/her',
  'core.man': 'Man · he/him',
  'core.nonbinary': 'Non-binary · they/them',

  // Node: modules
  'modules.tag': 'Modules',
  'modules.selected': '{n} selected',
  'modules.search': 'Search modules',
  'modules.pickedOnly': 'Show selected only',
  'modules.order': 'Output order',
  'module.editAria': 'Edit {title}',
  'module.none': 'No shared modules to show.',
  'part.archived': 'Archived part',
  'part.emptyOverride': 'The text is cleared in this preset.',
  'part.up': 'Move up',
  'part.down': 'Move down',
  'part.override': 'Edit in this preset',
  'part.remove': 'Remove',
  'part.none': 'No parts selected.',

  // Node: this bot's setup
  'setup.title': 'This bot’s setup',
  'setup.tag': 'Setup',
  'setup.role': 'Role',
  'setup.relationship': 'Relationship',
  'setup.situation': 'Starting situation',

  // Node: bot record
  'record.title': 'Bots this persona was used with',
  'record.tag': 'Record only',
  'record.botName': 'Bot name',
  'record.botNamePh': 'e.g. Night Radio',
  'record.url': 'Bot link',
  'record.openLink': 'Open bot link',
  'record.note': 'Notes',
  'record.notePh': 'Since when, and with which setup',
  'record.hint': 'This is just for your records, so it isn’t included in the copied persona.',

  // Node: images
  'image.title': 'Persona images',
  'image.count': '{n} / 50 images',
  'image.untitled': 'Untitled image',
  'image.archivedMark': ' (archived)',
  'image.pickAria': 'Set {name} as the cover image',
  'image.editAria': 'Edit label and note for {name}',
  'image.empty': 'No images yet. You can upload several at once.',
  'image.hint': 'Click an image to make it this preset’s cover image. Click it again to clear it.',
  'image.add': 'Add images',
  'image.importFolder': 'Import from folder',
  'image.rescan': 'Re-read ‘{name}’',
  'image.gallery': 'Manage gallery',
  'image.folderPath': 'Image folder path (record only)',
  'image.folderPlaceholder': 'e.g. C:\\Pictures\\Rowan',
  'image.openFolder': 'Open in File Explorer',
  'image.browseFolder': 'Browse for folder',
  'image.launcherHint': 'To open folders in File Explorer, start the app with `start-persona-builder.bat`.',
  'image.dropHint': 'You can also drop images or a folder onto this box. Imported images are compressed and stored in this browser; your original files are never touched.',
  'image.cover': 'Cover image',
  'image.download': 'Download image',
  'image.openFail': 'Can’t open this image.',
  'image.fileMissing': 'Can’t find the stored image file.',

  // Storage
  'storage.used': 'Browser storage: {used} used of about {quota}',
  'storage.kept': ' · Protected from being cleared',
  'storage.notKept': ' · The browser may clear it if space runs low, so keep a backup',

  // Saving and switching
  'error.presetName': 'Enter a preset name.',
  'error.botUrl': 'Enter an http:// or https:// URL for the bot link.',
  'status.savedDemo': 'Saved the sample preset.',
  'status.saved': 'Saved the preset.',
  'unsaved.body': 'What should happen to your changes in this preset?',
  'unsaved.save': 'Save and continue',
  'unsaved.discard': 'Discard changes and continue',

  // Dialog: persona core
  'persona.edit': 'Edit persona core',
  'error.personaName': 'Enter a persona name.',
  'status.personaSaved': 'Saved the persona core.',
  'preset.start': 'Start editing',

  // Dialog: modules
  'module.editTitle': 'Edit shared module',
  'module.addTitle': 'Add a shared module',
  'module.hasChildren': 'A module that has sub-parts stays at the top level.',
  'module.parent': 'Parent module',
  'module.name': 'Module name',
  'module.body': 'Output text',
  'module.archive': 'Archive module',
  'error.moduleName': 'Enter a module name.',
  'status.moduleSaved': 'Saved the shared module.',
  'status.moduleArchived': 'Archived the module. Presets that already use it keep the text they saved.',
  'status.moduleRestored': 'Restored the shared module.',
  'module.restoreParentFirst': 'Restore the parent module first',
  'override.body': 'Applies to what this preset copies.',
  'override.reset': 'Use the saved shared text',

  // Dialog: review shared changes
  'review.title': 'Review shared changes',
  'review.before': 'Before',
  'review.after': 'After',
  'review.empty': '(empty)',
  'review.local': 'This preset has its own custom text.',
  'review.apply': 'Apply selected changes',

  // Dialogs: gallery and images
  'gallery.title': 'Persona gallery',
  'gallery.inUse': 'Images in use: {n} / 50',
  'gallery.showActive': 'Show images in use',
  'gallery.showArchived': 'Show archived images',
  'gallery.editLabel': 'Edit label and note',
  'gallery.none': 'No images to show.',
  'image.editTitle': 'Edit image label and note',
  'image.label': 'Label',
  'image.note': 'Note',
  'image.keepArchived': 'Keep archived',
  'image.deleteInfo': 'Permanently removes this archived image from the browser to free up space. This can’t be undone.',
  'image.deleteBlocked': 'It’s a preset’s cover image, so it can’t be deleted permanently.',
  'image.deleteNow': 'Delete permanently',
  'image.deleteTitle': 'Delete image permanently',
  'image.deleteBody': 'This permanently removes ‘{name}’ from this browser.',
  'image.deleteWarn': 'This can’t be undone. Download a JSON backup first if you need one.',
  'error.imageRestoreFull': 'Make room in the gallery first, then restore this image.',
  'error.imageDelete': 'Only archived images that no preset uses can be deleted permanently.',
  'status.imageDeleted': 'Deleted the image permanently.',

  // Importing images
  'import.saving': 'Saving images… ({i} / {total})',
  'import.saved': '{where}Saved {n} {n|image|images}.',
  'import.duplicate': 'Skipped {n} already in the gallery.',
  'import.full': 'The gallery is full ({limit} images), so {n} couldn’t be added.',
  'import.tooLarge': 'Skipped {n} over 40 MB.',
  'import.failed': 'Skipped {n} that couldn’t be opened ({names}{more}).',
  'import.more': ' and more',
  'import.truncated': 'The folder is large, so only the first {n} images were checked.',
  'import.error': 'Saving the rest failed: {error}',
  'import.whereFolder': 'From the folder: ',
  'import.whereFolderNamed': 'From the ‘{name}’ folder: ',
  'import.whereDrop': 'From what you dropped: ',
  'error.noImages': 'No image files to import. Pick a folder that has JPEG, PNG, WebP, or similar images.',
  'error.noRescanFolder': 'There’s no folder to re-read. Click “Import from folder” first.',
  'error.folderDenied': 'Permission to read this folder wasn’t granted.',

  // Image folder path and launcher
  'status.folderPathSaved': 'Saved the image folder path.',
  'status.folderPathCleared': 'Cleared the image folder path.',
  'status.folderOpened': 'Opened the folder in File Explorer.',
  'status.folderPicking': 'A folder picker opened. Look for it on the taskbar.',
  'status.folderNotPicked': 'No folder picked.',
  'server.bad-request': 'Enter a folder path.',
  'server.not-absolute': 'Enter the full path, starting with the drive letter. Example: C:\\Pictures\\Rowan',
  'server.no-folder': 'There’s no folder at this path.',
  'server.too-large': 'The request is too large.',
  'server.forbidden': 'That request isn’t allowed.',
  'server.unknown': 'That feature doesn’t exist.',
  'server.open-failed': 'Couldn’t open the folder. ({detail})',
  'server.failed': 'The launcher couldn’t handle the request.',

  // Sample, restore, backup
  'status.demoOpened': 'Try switching between the modern and fantasy presets.',
  'status.backToMine': 'Back in your library.',
  'status.demoCopied': 'Copied the sample to your library.',
  'restore.title': 'Restore library',
  'restore.counts': '{p} {p|persona|personas}, {m} {m|module|modules}, {s} {s|preset|presets}, {i} {i|image|images}',
  'restore.current': 'Current · {counts}',
  'restore.backup': 'Backup · {counts}',
  'restore.warn': 'This replaces your whole current library with the backup.',
  'restore.apply': 'Replace with backup',
  'status.restored': 'Restored your presets and images.',
  'status.backupSavedOnly': 'Backed up your saved library. Save your edits to the preset to include them.',
  'status.backupDone': 'Downloaded the backup.',

  // Storage and model errors
  'error.otherTabOpen': 'Close other tabs that have this app open, then try again.',
  'error.otherTabSaved': 'Another tab saved the library. Check that tab, then reload this one.',
  'error.quota': 'Browser storage is full. Download a backup, then delete archived images permanently to free up space.',
  'error.saveFailed': 'Saving failed.',
  'error.backupImageMissing': 'Can’t find an image file to back up.',
  'error.backupBadImage': 'The backup contains an invalid image.',
  'error.backupVersion': 'Pick a supported v1 backup file.',
  'error.backupNoFiles': 'The backup is missing image files.',
  'error.backupBadLinks': 'The backup has invalid image links.',
  'error.backupInvalid': 'The backup data has an invalid format or invalid links.',
  'error.compress': 'Couldn’t compress the image.',
  'error.imageFormat': 'This image format can’t be saved.',

  // Sample workspace names and notes
  'demo.modern.name': 'Modern · Late-night radio',
  'demo.modern.bot': 'Night Radio (sample bot)',
  'demo.modern.note': 'Started in late March. Playing it as coworkers at the station.',
  'demo.fantasy.name': 'Fantasy · Snowfield patrol',
  'demo.fantasy.bot': 'Snowfield Patrol (sample bot)',
  'demo.module.wolf': 'Arctic wolf',
  'demo.module.look': 'Variable appearance',
  'demo.module.power': 'Species ability',
  'demo.image.neutral': 'Neutral',
  'demo.image.smile': 'Smiling',
  'demo.image.profile': 'Profile',

  // Guided tour
  'tour.title': 'Guide',
  'tour.count': '{n} / {total}',
  'tour.prev': 'Back',
  'tour.next': 'Next',
  'tour.finish': 'Done',
  'tour.skip': 'Skip',
  'tour.1': 'Make one preset per bot. It’s the same character, with only the settings that bot needs.',
  'tour.2': 'What stays the same in every world — name, looks, way of speaking — lives in the core.',
  'tour.3': 'Settings that differ by world come from shared modules, like wolf ears only in the fantasy preset.',
  'tour.4': 'Write this bot’s role, relationships, and starting situation.',
  'tour.5': 'Keep the bot’s link and notes here. They aren’t included in the copied text.',
  'tour.6': 'Upload several images, then click one to make it this preset’s cover image. You can drop a whole folder too.',
  'tour.7': 'Only the connected parts are gathered here and copied in one go. Paste it into the persona field on SaucePan.',
};

const dictionary = { ko, en };
export const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ko';
document.documentElement.lang = lang;

const warned = new Set();
export function t(key, vars = {}) {
  const text = dictionary[lang][key];
  if (text === undefined) {
    if (!warned.has(key)) {
      warned.add(key);
      console.warn(`i18n: missing key "${key}"`);
    }
    return key;
  }
  return text
    .replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (_, name, one, many) => Number(vars[name]) === 1 ? one : many)
    .replace(/\{(\w+)\}/g, (match, name) => name in vars ? String(vars[name]) : match);
}

// 고정 화면(app.html)의 글자를 사전으로 채운다.
const targets = [
  ['data-i18n', (element, text) => { element.textContent = text; }],
  ['data-i18n-title', (element, text) => element.setAttribute('title', text)],
  ['data-i18n-aria-label', (element, text) => element.setAttribute('aria-label', text)],
  ['data-i18n-placeholder', (element, text) => element.setAttribute('placeholder', text)],
  ['data-i18n-content', (element, text) => element.setAttribute('content', text)],
];
export function applyI18n(root = document) {
  for (const [attribute, apply] of targets) {
    for (const element of root.querySelectorAll(`[${attribute}]`)) apply(element, t(element.getAttribute(attribute)));
  }
}

// 지금 주소에서 lang만 바꾼 주소. 다른 매개변수는 그대로 둔다.
export function otherLanguageUrl(extra = {}) {
  const url = new URL(location.href);
  url.searchParams.set('lang', lang === 'en' ? 'ko' : 'en');
  for (const [name, value] of Object.entries(extra)) url.searchParams.set(name, value);
  return url.href;
}

export const dictionaries = dictionary;
