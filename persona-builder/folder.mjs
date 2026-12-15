// 폴더에서 이미지 파일을 모은다. 브라우저의 폴더 핸들(showDirectoryPicker)과
// 폴더 입력칸(webkitdirectory) 두 방식을 같은 모양으로 돌려준다.
const imageName = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
export const isImageName = name => imageName.test(name);
export const sourceKey = file => `${file.name}|${file.size}|${file.lastModified}`;

// 사진 폴더 전체처럼 큰 폴더를 골라도 멈추지 않게, 이미지 파일은 이만큼만 모은다.
// 결과 배열에 truncated가 true면 더 있었는데 멈췄다는 뜻이다.
export const FOLDER_LIMIT = 500;

function sortByName(files, truncated = false) {
  const sorted = files.sort((a, b) => a.name.localeCompare(b.name, 'ko', { numeric: true }));
  if (truncated) sorted.truncated = true;
  return sorted;
}

async function walk(handle, depth, found) {
  for await (const [name, child] of handle.entries()) {
    if (found.length >= FOLDER_LIMIT) return true;
    if (child.kind === 'file' && isImageName(name)) found.push(await child.getFile());
    else if (child.kind === 'directory' && depth > 0 && await walk(child, depth - 1, found)) return true;
  }
  return false;
}

export async function readFolder(handle) {
  const found = [];
  const truncated = await walk(handle, 2, found);
  return sortByName(found, truncated);
}

export function fromInput(fileList) {
  const found = sortByName([...fileList].filter(file => isImageName(file.name)));
  return found.length > FOLDER_LIMIT ? sortByName(found.slice(0, FOLDER_LIMIT), true) : found;
}

export const canPickFolder = () => typeof window.showDirectoryPicker === 'function';
