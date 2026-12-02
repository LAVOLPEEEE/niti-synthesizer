function getRectWithoutBorder(element) {
  const rect = element.getBoundingClientRect()

  // clientTop и clientLeft равны толщине верхней и левой рамок в пикселях
  const top = rect.top + element.clientTop
  const left = rect.left + element.clientLeft

  // clientWidth и clientHeight равны ширине и высоте внутри рамок (включая padding)
  const width = element.clientWidth
  const height = element.clientHeight

  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height
  }
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const pick = (list) => list[Math.floor(Math.random() * list.length)]

// 'x...x...' → [1, 0, 0, 0, 1, 0, 0, 0]
const parsePattern = (text = '') =>
  Array.from({ length: 16 }, (_, i) => (text[i] === 'x' ? 1 : 0))

export { getRectWithoutBorder, clamp, pick, parsePattern }
