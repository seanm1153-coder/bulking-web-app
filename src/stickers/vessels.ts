import { line, p, r, type Shape } from './shapes'

// What you build in, in a 400×420 box. Each has a back and a front, and the
// food goes between them. The insides are in lib/tumble.ts.

export const VESSEL_BOX = '0 0 400 420'

export const JAR_INSIDE = 'M92 46 H308 L280 284 Q279 296 267 296 H133 Q121 296 120 284 Z'

export const BLENDER_BACK: Shape[] = [
  p('M306 78 H346 Q374 78 370 106 L354 216 Q350 242 324 242 H284 L288 212 H316 Q325 212 326 204 L338 118 Q339 108 330 108 H302 Z', 'dish'),
  p('M86 40 Q86 34 92 34 H308 Q314 34 314 40 L286 290 Q285 304 270 304 H130 Q115 304 114 290 Z', 'jar'),
  p('M112 304 H288 L312 394 Q315 408 300 408 H100 Q85 408 88 394 Z', 'dish'),
]
export const BLENDER_FRONT: Shape[] = [
  line('M86 40 Q86 34 92 34 H308 Q314 34 314 40 L286 290 Q285 304 270 304 H130 Q115 304 114 290 Z', 'ink', 8),
  line('M302 92 H282 M296 142 H284 M291 192 H271 M285 242 H273', 'ink', 6),
  line('M110 74 L128 226', 'white', 11, undefined, { opacity: 0.8 }),
]
export const BLENDER_LID: Shape[] = [r(166, -14, 68, 26, 10, 'dish'), r(74, 6, 252, 34, 13, 'dish')]

export const BOWL_BACK: Shape[] = [p('M14 228 Q14 218 24 218 H376 Q386 218 386 228 Q374 376 246 392 V398 Q246 408 236 408 H164 Q154 408 154 398 V392 Q26 376 14 228 Z', 'dish')]
export const BOWL_FRONT: Shape[] = [
  p('M14 242 Q14 232 24 232 H376 Q386 232 386 242 Q368 380 246 392 V398 Q246 408 236 408 H164 Q154 408 154 398 V392 Q32 380 14 242 Z', 'dish'),
  line('M48 262 H352', 'cream', 9, '3 24'),
]

// What a burger is stacked on.
export const BOARD_BOX = '0 0 400 96'
export const BOARD: Shape[] = [r(22, 18, 356, 60, 22, 'cone'), line('M52 34 H112 M290 62 H346 M318 34 H350 M48 62 H88', 'coneLine', 5)]
