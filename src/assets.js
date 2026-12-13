export function asset(name) {
  return globalThis.art?.[name] || new URL('./art/' + name + '.webp', document.baseURI).href
}
export async function loadMaterials() {
  const img = new Image()
  img.src = asset('materials')
  await img.decode()
  return img
}
