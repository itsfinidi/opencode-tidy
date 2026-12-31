"use strict"

// Project names are data from elsewhere that an agent reads and a person sees:
// one short line, without control, direction-changing or invisible characters.
const UNSAFE = /[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Bidi_Control}\u200B\u2060\uFEFF\u{E0000}-\u{E007F}]+/gu
const NAME = 100
function plainName(name) {
  const text = [...name.replace(UNSAFE, " ").replace(/\s+/g, " ").trim()]
  return text.length > NAME ? text.slice(0, NAME).join("") + "…" : text.join("")
}

module.exports = { plainName }
