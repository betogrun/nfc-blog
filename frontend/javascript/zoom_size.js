// The size an image opens at in its dialog (#164), kept apart from the DOM so
// test/javascript/zoom_size.test.js can run it under `node --test`.
//
// `natural` is the image's own size (naturalWidth and naturalHeight) and `room` the space the
// dialog leaves it in the window, both as { width, height }. Returns the largest size that fits
// the room with the image's proportions, or null while the image hasn't loaded.

// Screenshots blur when stretched further than this.
const MAX_SCALE = 2

export function zoomedSize(natural, room) {
  if (!natural.width || !natural.height) return null

  const scale = Math.min(room.width / natural.width, room.height / natural.height, MAX_SCALE)
  return { width: Math.round(natural.width * scale), height: Math.round(natural.height * scale) }
}
