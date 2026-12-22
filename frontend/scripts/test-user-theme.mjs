import * as assert from "node:assert"
import {
  defaultPrefs,
  validatePrefs,
  report,
  ROLES,
} from "../src/utils/customThemeCore.js"

const hexRe = /^#[0-9A-Fa-f]{6}$/

// 1. defaultPrefs() is valid
const prefs = defaultPrefs()
assert.equal(prefs.v, 2)
assert.equal(prefs.active, "light")
assert.equal(prefs.textSize, "medium")
assert.equal(prefs.reduceMotion, false)
assert.equal(prefs.slots.light.name, "My Light theme")
assert.equal(prefs.slots.dark.name, "My Dark theme")
assert.equal(prefs.presets.length, 0)

// 2. both default slots: every color is valid hex; no "bad" item in report()
// (the border item may be "weak")
for (const slot of ["light", "dark"]) {
  const items = report(prefs.slots[slot].colors)
  for (const role of ROLES) {
    assert.ok(
      hexRe.test(prefs.slots[slot].colors[role]),
      `${slot}.${role} is valid hex`
    )
  }
  const nonBorderBad = items.filter(
    (i) => i.label !== "border on background" && i.level === "bad"
  )
  assert.equal(
    nonBorderBad.length,
    0,
    `no bad readability in ${slot} (border may be weak)`
  )
}

// 3. validatePrefs repairs garbage input and never throws
const garbage = {
  v: "not-a-number",
  active: "moon",
  slots: {
    light: { name: "A".repeat(100), colors: { background: "#12", card: "not-a-color" } },
    dark: { name: "", colors: {} },
  },
  presets: Array.from({ length: 20 }, (_, i) => ({ name: "P" + i, colors: { background: "#12" } })),
  textSize: "huge",
  reduceMotion: "yes",
}

let repaired
assert.doesNotThrow(() => {
  repaired = validatePrefs(garbage)
})
assert.equal(repaired.v, 2)
assert.equal(repaired.active, "light")
assert.equal(repaired.textSize, "medium")
assert.equal(repaired.reduceMotion, false)
assert.equal(repaired.presets.length, 8)
assert.equal(repaired.slots.light.name, "A".repeat(40))
assert.equal(repaired.slots.dark.name, "My Dark theme")
assert.ok(hexRe.test(repaired.slots.light.colors.background))
assert.ok(hexRe.test(repaired.slots.dark.colors.background))

// null / wrong types never throw
assert.doesNotThrow(() => validatePrefs(null))
assert.doesNotThrow(() => validatePrefs(undefined))
assert.doesNotThrow(() => validatePrefs("nope"))
assert.doesNotThrow(() => validatePrefs([1, 2, 3]))
assert.doesNotThrow(() => validatePrefs({}))

console.log("ALL TESTS PASSED")
