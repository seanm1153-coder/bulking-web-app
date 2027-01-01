// Every sticker is a list of simple shapes in a 200×200 box. <Sticker> draws
// them twice: once fat and white for the die-cut border, then filled with an
// ink outline. Colors are named roles, so a sticker can be recolored by
// overriding roles (a chocolate shake is the shake with a brown `shake`).

export const PALETTE = {
  ink: '#1B1A17', white: '#FFFFFF', cream: '#FFF6DE',
  plate: '#FFB4C6', plateWhite: '#FFFFFF',
  cake: '#E39A3B', cakeLight: '#F6B94E', syrup: '#8A3B12', butter: '#FFE45C',
  bun: '#F3A847', patty: '#7A4128', cheese: '#FFC72C', cheeseLight: '#FFDC6B', cheeseHole: '#E9A800', lettuce: '#5BC25A', seed: '#FFF6DE',
  shake: '#F2C98B', shakeLight: '#FFE2B0', whip: '#FFFFFF', topper: '#7A4128', straw: '#2B45E0',
  bowl: '#2B45E0', rice: '#FFFFFF', chicken: '#C7783A', beans: '#4A2C2A', corn: '#FFD447', avocado: '#7DBE5A',
  pasta: '#FFD447', sauce: '#D8402B', meatball: '#8A3B12', basil: '#5BC25A',
  bread: '#E8B46A', pb: '#C9813E', honey: '#F2B02E',
  egg: '#FFFFFF', yolk: '#FFC21A', bacon: '#D45A3C',
  tortilla: '#F2D29B', filling: '#FFF3D6', foil: '#CFD7E0',
  jar: '#DDF2FF', oats: '#EBD3A0', chip: '#5A3420', nut: '#C98A4B', spoon: '#CFD7E0',
  crust: '#E3973D', pepperoni: '#D8402B',
  lid: '#FF5A36', peanut: '#B8642B', milkBlue: '#2B45E0',
  avoSkin: '#3E7A2E', avoFlesh: '#CDE88E', avoPit: '#9A5B2E',
  oil: '#C8D85A', olive: '#5C7A2B',
  butterTop: '#FFF0A0', butterSide: '#FFD95C', wrapper: '#FFFFFF',
  almond: '#C98A4B', cashew: '#F0D6A0', almondLine: '#9A5B2E',
  baconFat: '#FFD9C7', bone: '#FFF6DE', chickenLight: '#E39A5B', chopstick: '#E8B46A',
  choc: '#7A4128', chocDark: '#4A2616', chocWrap: '#FF5A36',
  cone: '#E8B46A', coneLine: '#B8642B', vanilla: '#FFF3D6',
  cap: '#C7783A', capSpot: '#F2C98B', stem: '#FFF3D6',
  onion: '#C58BD1', onionLine: '#8E4FA0', sprout: '#5BC25A',
  chili: '#E8352B',
  fish: '#9ED2F6', fishFin: '#2B45E0',
  tomato: '#FF5A36', leaf: '#3E9A3A',
  pickle: '#6FA03A', pickleBump: '#4C7A25',
  fry: '#FFD447', carton: '#FF5A36', noodle: '#E8B46A', noodleLine: '#B8642B', takeout: '#FFFFFF',
  dish: '#2B45E0',
  pot: '#2B45E0', potInside: '#1F2F9E', stew: '#FF8A3D',
  tub: '#FFE2B0', tubLid: '#1B1A17', coffee: '#5B3A26', ice: '#BFE6FF',
  grain: '#D9BE86', beanLight: '#8A5A55', husk: '#5BC25A', nacho: '#FFC94D', nachoSpot: '#E3973D',
  crumb: '#FFE0A8', crisp: '#D98A3A', crispLight: '#F0B463', ring: '#E9A548', drip: '#C9813E', dripLight: '#E3A868',
  cover: '#2B45E0', page: '#FFF6DE', label: '#FFD447', ribbon: '#FF5A36',
  iron: '#3B4252', grip: '#CFD7E0', dial: '#FFFFFF', needle: '#FF5A36', scaleTop: '#2B45E0', scalePad: '#8FA0F5',
  wood: '#E8B46A', wire: '#E3E8EE', month: '#FF5A36', day: '#E4E1DA', dayDone: '#5BC25A',
  casing: '#7C4DDB', screen: '#D9F5DE', key: '#FFFFFF', keyEquals: '#FFD447',
  fridge: '#BFE6FF', fridgeDoor: '#9ED2F6', frost: '#FFFFFF', magnet: '#FFD447', magnet2: '#FF5A36', note: '#FFF6DE',
  crumbSoft: '#FFF3D6', box: '#2B45E0',
}

export type Role = keyof typeof PALETTE
export type Palette = Partial<Record<Role, string>>

type Attrs = Record<string, string | number>
export interface Shape {
  el: 'rect' | 'circle' | 'ellipse' | 'path'
  a: Attrs
  fill?: Role
  line?: Role // stroke-only shape in this color
  w?: number
  dash?: string
  flat?: boolean // no outline and no die-cut (highlights, small dots)
}

export const r = (x: number, y: number, width: number, height: number, rx: number, fill: Role, extra: Attrs = {}): Shape =>
  ({ el: 'rect', a: { x, y, width, height, rx, ...extra }, fill })
export const c = (cx: number, cy: number, rad: number, fill: Role, extra: Attrs = {}, flat = false): Shape =>
  ({ el: 'circle', a: { cx, cy, r: rad, ...extra }, fill, flat })
export const e = (cx: number, cy: number, rx: number, ry: number, fill: Role, extra: Attrs = {}, flat = false): Shape =>
  ({ el: 'ellipse', a: { cx, cy, rx, ry, ...extra }, fill, flat })
export const p = (d: string, fill: Role, extra: Attrs = {}): Shape => ({ el: 'path', a: { d, ...extra }, fill })
export const line = (d: string, color: Role, w = 5, dash?: string, extra: Attrs = {}): Shape =>
  ({ el: 'path', a: { d, ...extra }, line: color, w, dash })

const sprinkle = (x: number, y: number, angle: number, fill: Role): Shape =>
  ({ el: 'rect', a: { x: x - 6, y: y - 2.5, width: 12, height: 5, rx: 2.5, transform: `rotate(${angle} ${x} ${y})` }, fill, flat: true })
const salt = (x: number, y: number): Shape =>
  ({ el: 'rect', a: { x: x - 3, y: y - 3, width: 6, height: 6, rx: 1, transform: `rotate(20 ${x} ${y})` }, fill: 'white', flat: true })

export const seeds = (y: number) => [
  e(70, y + 14, 5, 3, 'seed', { transform: `rotate(-30 70 ${y + 14})` }),
  e(93, y, 5, 3, 'seed', { transform: `rotate(-10 93 ${y})` }),
  e(116, y, 5, 3, 'seed', { transform: `rotate(12 116 ${y})` }),
  e(138, y + 12, 5, 3, 'seed', { transform: `rotate(30 138 ${y + 12})` }),
]

const tilt = { transform: 'rotate(-20 100 104)' }

export const STICKERS = {
  pancakes: [
    e(100, 176, 90, 16, 'plate'),
    r(28, 140, 144, 30, 15, 'cake'),
    r(34, 114, 132, 30, 15, 'cakeLight'),
    r(28, 88, 144, 30, 15, 'cake'),
    r(36, 62, 128, 30, 15, 'cakeLight'),
    p('M44 70 Q100 50 156 70 L157 88 Q152 100 147 88 L145 80 Q126 86 108 82 L106 108 Q100 120 94 108 L92 82 Q72 82 58 78 L56 96 Q51 106 46 96 Z', 'syrup'),
    r(82, 40, 36, 26, 5, 'butter', { transform: 'rotate(-8 100 53)' }),
  ],
  burger: [
    r(30, 148, 140, 28, 13, 'bun'),
    r(22, 116, 156, 32, 16, 'patty'),
    p('M26 110 H174 V122 H156 L146 140 L136 122 H88 L76 138 L64 122 H26 Z', 'cheese'),
    p('M20 106 Q30 92 40 104 Q50 92 60 104 Q70 92 80 104 Q90 92 100 104 Q110 92 120 104 Q130 92 140 104 Q150 92 160 104 Q170 92 180 106 L180 114 H20 Z', 'lettuce'),
    p('M28 100 C28 50 62 32 100 32 C138 32 172 50 172 100 Z', 'bun'),
    ...seeds(46),
  ],
  shake: [
    r(118, 4, 13, 88, 6.5, 'straw', { transform: 'rotate(16 124 48)' }),
    p('M56 74 H144 L132 188 H68 Z', 'shake'),
    p('M59 100 H141 L139 118 H61 Z', 'shakeLight'),
    p('M50 80 Q40 54 68 54 Q72 30 98 36 Q120 22 134 46 Q162 46 152 80 Z', 'whip'),
    c(100, 34, 12, 'topper'),
    sprinkle(68, 62, 20, 'lid'), sprinkle(122, 50, -30, 'milkBlue'), sprinkle(136, 66, 60, 'lettuce'), sprinkle(84, 46, -50, 'butter'),
  ],
  bowl: [
    c(70, 94, 22, 'rice'), c(102, 80, 24, 'rice'), c(136, 88, 22, 'rice'),
    r(42, 68, 50, 22, 10, 'chicken', { transform: 'rotate(-12 67 79)' }),
    r(116, 64, 56, 24, 10, 'chicken', { transform: 'rotate(14 144 76)' }),
    p('M88 70 Q106 38 128 62 Q108 76 88 70 Z', 'avocado'),
    c(154, 92, 8, 'corn'), c(50, 92, 7, 'beans'),
    p('M16 98 H184 Q178 172 100 176 Q22 172 16 98 Z', 'bowl'),
    line('M40 120 H160', 'cream', 5, '2 14'),
  ],
  pasta: [
    e(100, 128, 96, 42, 'plateWhite'),
    p('M34 120 C50 66 150 66 166 120 C140 148 60 148 34 120 Z', 'pasta'),
    line('M52 116 C72 92 92 136 112 108 C132 82 142 128 158 112', 'ink', 4),
    line('M58 130 C82 112 102 140 126 120 C142 106 148 132 154 126', 'ink', 4),
    p('M68 98 Q100 76 134 96 Q140 114 112 116 Q82 120 68 98 Z', 'sauce'),
    c(88, 96, 16, 'meatball'), c(122, 92, 14, 'meatball'), c(106, 112, 13, 'meatball'),
    p('M118 72 Q130 50 148 58 Q136 76 118 72 Z', 'basil'),
  ],
  toast: [
    p('M34 178 V90 C10 86 14 32 62 32 H138 C186 32 190 86 166 90 V178 Z', 'bread'),
    p('M48 164 V96 C32 90 34 52 66 52 H134 C166 52 168 90 152 96 V164 Z', 'pb'),
    line('M60 80 Q74 96 88 80 T116 80 T142 82', 'honey', 7),
    line('M58 114 Q72 130 86 114 T114 114 T144 116', 'honey', 7),
    line('M62 146 Q76 158 90 146 T118 146 T140 148', 'honey', 7),
    salt(76, 98), salt(124, 98), salt(100, 132), salt(132, 132), salt(72, 132),
  ],
  sandwich: [
    r(36, 146, 128, 28, 13, 'bun'),
    p('M28 136 Q43 124 58 136 Q73 148 88 136 Q103 124 118 136 Q133 148 148 136 Q163 124 174 134 L174 146 Q160 154 146 146 Q131 138 116 146 Q101 154 86 146 Q71 138 56 146 Q41 154 28 146 Z', 'bacon'),
    p('M30 120 H170 V130 H150 L142 146 L134 130 H78 L70 144 L62 130 H30 Z', 'cheese'),
    p('M26 112 Q34 98 60 102 Q80 94 100 100 Q124 92 146 102 Q170 98 174 114 Q170 124 100 124 Q30 124 26 112 Z', 'egg'),
    e(100, 106, 20, 12, 'yolk'),
    p('M30 104 C30 58 62 40 100 40 C138 40 170 58 170 104 Z', 'bun'),
    ...seeds(54),
  ],
  burrito: [
    r(62, 22, 76, 166, 38, 'tortilla', tilt),
    e(100, 42, 32, 16, 'filling', tilt),
    c(86, 40, 6, 'beans', tilt, true), c(101, 47, 6, 'lettuce', tilt, true), c(113, 38, 6, 'chicken', tilt, true), c(98, 34, 4, 'sauce', tilt, true),
    p('M62 112 L72 104 L82 112 L92 104 L102 112 L112 104 L122 112 L132 104 L138 110 V150 Q138 188 100 188 Q62 188 62 150 Z', 'foil', tilt),
    line('M80 130 V166', 'white', 5, undefined, tilt),
  ],
  jar: [
    r(124, 6, 14, 74, 7, 'spoon', { transform: 'rotate(18 131 43)' }),
    r(46, 52, 108, 134, 24, 'jar'),
    r(54, 112, 92, 66, 16, 'oats'),
    r(54, 92, 92, 24, 6, 'whip'),
    c(78, 86, 10, 'chip'), c(100, 82, 11, 'nut'), c(124, 86, 10, 'chip'),
    r(40, 42, 120, 18, 9, 'foil'),
    line('M64 128 V164', 'white', 6),
  ],
  pizza: [
    p('M100 188 L30 56 Q100 24 170 56 Z', 'cheese'),
    p('M26 54 Q100 16 174 54 L168 72 Q100 38 32 72 Z', 'crust'),
    c(84, 88, 13, 'pepperoni'), c(118, 96, 12, 'pepperoni'), c(98, 128, 11, 'pepperoni'), c(104, 160, 7, 'pepperoni'),
  ],
  egg: [
    p('M30 100 C10 50 70 18 110 34 C160 18 196 66 172 104 C192 150 134 184 96 168 C46 188 6 150 30 100 Z', 'egg'),
    c(102, 98, 34, 'yolk'),
    e(90, 86, 10, 6, 'white', {}, true),
  ],
  pbJar: [
    r(44, 56, 112, 128, 26, 'pb'),
    r(56, 92, 88, 60, 12, 'cream'),
    c(90, 122, 14, 'peanut'), c(110, 122, 14, 'peanut'),
    r(52, 28, 96, 34, 9, 'lid'),
    line('M68 36 V54 M84 36 V54 M100 36 V54 M116 36 V54 M132 36 V54', 'ink', 3),
  ],
  milk: [
    r(66, 20, 68, 16, 4, 'white'),
    p('M52 76 L72 34 H128 L148 76 Z', 'cream'),
    r(52, 74, 96, 112, 6, 'white'),
    r(52, 110, 96, 46, 0, 'milkBlue'),
    p('M100 118 Q114 136 100 148 Q86 136 100 118 Z', 'white'),
  ],
  avocado: [
    p('M100 16 C136 16 154 70 164 112 C176 162 140 190 100 190 C60 190 24 162 36 112 C46 70 64 16 100 16 Z', 'avoSkin'),
    p('M100 34 C126 34 140 76 148 112 C156 152 132 174 100 174 C68 174 44 152 52 112 C60 76 74 34 100 34 Z', 'avoFlesh'),
    c(100, 128, 26, 'avoPit'),
    c(92, 118, 6, 'white', {}, true),
  ],
  cheese: [
    p('M20 100 L140 40 L184 100 Z', 'cheeseLight'),
    p('M20 100 H184 V156 Q184 164 176 164 H28 Q20 164 20 156 Z', 'cheese'),
    e(58, 130, 12, 9, 'cheeseHole'), e(122, 142, 9, 7, 'cheeseHole'), e(156, 120, 11, 8, 'cheeseHole'), e(118, 76, 9, 5, 'cheeseHole'),
  ],
  oil: [
    r(86, 8, 28, 22, 4, 'lid'),
    r(90, 26, 20, 36, 4, 'oil'),
    p('M68 84 Q68 62 90 60 H110 Q132 62 132 84 V180 Q132 190 122 190 H78 Q68 190 68 180 Z', 'oil'),
    r(76, 110, 48, 54, 6, 'cream'),
    p('M98 122 Q114 142 98 154 Q82 142 98 122 Z', 'oil'),
    p('M104 124 Q118 110 122 124 Q112 132 104 124 Z', 'lettuce'),
  ],
  butter: [
    p('M24 120 L120 70 L180 98 L84 148 Z', 'butterTop'),
    p('M24 120 L84 148 V176 L24 148 Z', 'butter'),
    p('M84 148 L180 98 V126 L84 176 Z', 'butterSide'),
    p('M84 148 L136 121 V149 L84 176 Z', 'wrapper'),
    line('M96 152 L124 138', 'milkBlue', 4),
    line('M96 162 L118 151', 'milkBlue', 4),
  ],
  nuts: [
    e(66, 128, 30, 20, 'almond', { transform: 'rotate(-30 66 128)' }),
    e(132, 132, 30, 20, 'almond', { transform: 'rotate(25 132 132)' }),
    p('M76 92 C60 60 92 34 112 52 C126 40 152 56 138 82 C150 108 118 122 104 104 C90 120 66 112 76 92 Z', 'cashew'),
    e(102, 160, 28, 18, 'almond', { transform: 'rotate(-6 102 160)' }),
    line('M52 120 Q66 128 80 136', 'almondLine', 3),
    line('M120 140 Q132 132 146 124', 'almondLine', 3),
    line('M84 158 Q102 164 120 160', 'almondLine', 3),
  ],
  bacon: [
    p('M20 92 Q47 62 74 92 Q101 122 128 92 Q155 62 182 92 L182 132 Q155 102 128 132 Q101 162 74 132 Q47 102 20 132 Z', 'bacon', { transform: 'rotate(-14 100 112)' }),
    line('M26 112 Q49 86 74 112 Q101 140 128 112 Q155 86 176 110', 'baconFat', 9, undefined, { transform: 'rotate(-14 100 112)' }),
  ],
  drumstick: [
    c(156, 182, 15, 'bone'), c(178, 160, 15, 'bone'),
    r(127, 104, 24, 76, 12, 'bone', { transform: 'rotate(-45 139 142)' }),
    p('M30 84 C22 34 84 12 124 42 C158 68 150 120 116 134 C86 146 38 128 30 84 Z', 'chicken'),
    e(72, 62, 18, 9, 'chickenLight', { transform: 'rotate(-30 72 62)' }, true),
  ],
  rice: [
    r(116, 6, 11, 100, 5.5, 'chopstick', { transform: 'rotate(24 121 56)' }),
    r(136, 12, 11, 96, 5.5, 'chopstick', { transform: 'rotate(36 141 60)' }),
    c(62, 96, 28, 'rice'), c(100, 78, 34, 'rice'), c(140, 94, 28, 'rice'),
    e(84, 74, 5, 3, 'cream', { transform: 'rotate(30 84 74)' }, true), e(112, 62, 5, 3, 'cream', { transform: 'rotate(-20 112 62)' }, true),
    e(60, 88, 5, 3, 'cream', { transform: 'rotate(-40 60 88)' }, true), e(142, 84, 5, 3, 'cream', { transform: 'rotate(15 142 84)' }, true),
    p('M16 98 H184 Q178 172 100 176 Q22 172 16 98 Z', 'bowl'),
    line('M40 120 H160', 'cream', 5, '2 14'),
  ],
  chocolate: [
    r(52, 16, 96, 112, 10, 'choc', { transform: 'rotate(-10 100 100)' }),
    line('M52 52 H148 M52 88 H148 M100 16 V112', 'chocDark', 5, undefined, { transform: 'rotate(-10 100 100)' }),
    p('M48 112 L58 102 L68 112 L78 102 L88 112 L98 102 L108 112 L118 102 L128 112 L138 102 L152 112 V124 H48 Z', 'foil', { transform: 'rotate(-10 100 100)' }),
    r(44, 118, 112, 70, 10, 'chocWrap', { transform: 'rotate(-10 100 100)' }),
    line('M60 152 H140', 'cream', 7, undefined, { transform: 'rotate(-10 100 100)' }),
  ],
  iceCream: [
    p('M60 104 L100 194 L140 104 Z', 'cone'),
    line('M74 120 L128 112 M80 140 L120 134 M88 160 L112 156', 'coneLine', 4),
    p('M54 104 Q54 56 100 56 Q146 56 146 104 Q135 116 123 104 Q111 116 100 104 Q89 116 77 104 Q65 116 54 104 Z', 'choc'),
    c(100, 46, 32, 'vanilla'),
    sprinkle(84, 34, 20, 'lid'), sprinkle(114, 30, -30, 'milkBlue'), sprinkle(108, 56, 60, 'lettuce'), sprinkle(86, 58, -50, 'butter'),
  ],
  mushroom: [
    p('M76 108 Q70 168 66 184 H134 Q130 168 124 108 Z', 'stem'),
    p('M18 118 C18 52 58 20 100 20 C142 20 182 52 182 118 Q100 136 18 118 Z', 'cap'),
    c(66, 66, 12, 'capSpot', {}, true), c(118, 48, 9, 'capSpot', {}, true), c(150, 88, 11, 'capSpot', {}, true), c(96, 92, 8, 'capSpot', {}, true),
  ],
  onion: [
    p('M90 44 L94 10 H106 L110 44 Z', 'sprout'),
    p('M100 34 C152 58 180 108 162 150 C148 184 52 184 38 150 C20 108 48 58 100 34 Z', 'onion'),
    line('M100 44 C80 80 72 132 84 174', 'onionLine', 4),
    line('M100 44 C120 80 128 132 116 174', 'onionLine', 4),
    line('M88 180 L84 194 M100 182 V196 M112 180 L116 194', 'ink', 3),
  ],
  chili: [
    p('M138 44 C140 24 156 14 172 20 L168 32 C158 30 152 38 152 48 Z', 'leaf'),
    p('M152 42 C182 72 166 144 114 172 C82 190 40 192 22 178 C70 168 110 128 126 70 C130 54 138 44 152 42 Z', 'chili'),
    e(132, 86, 6, 18, 'white', { transform: 'rotate(20 132 86)' }, true),
  ],
  fish: [
    p('M144 100 L188 60 V140 Z', 'fishFin'),
    p('M78 62 Q96 30 124 62 Z', 'fishFin'),
    e(90, 100, 72, 44, 'fish'),
    line('M116 70 Q128 100 116 130', 'fishFin', 4),
    c(52, 90, 10, 'white'),
    c(54, 90, 4, 'ink', {}, true),
  ],
  tomato: [
    p('M100 50 C160 44 188 90 178 130 C168 172 132 188 100 188 C68 188 32 172 22 130 C12 90 40 44 100 50 Z', 'tomato'),
    r(95, 16, 10, 30, 5, 'leaf'),
    p('M100 62 L74 50 L92 46 L82 30 L100 40 L118 30 L108 46 L126 50 Z', 'leaf'),
    e(60, 100, 16, 9, 'white', { transform: 'rotate(-35 60 100)' }, true),
  ],
  pickle: [
    r(66, 18, 68, 168, 34, 'pickle', { transform: 'rotate(28 100 102)' }),
    c(90, 48, 5, 'pickleBump', { transform: 'rotate(28 100 102)' }, true), c(112, 74, 5, 'pickleBump', { transform: 'rotate(28 100 102)' }, true),
    c(88, 98, 5, 'pickleBump', { transform: 'rotate(28 100 102)' }, true), c(110, 124, 5, 'pickleBump', { transform: 'rotate(28 100 102)' }, true),
    c(90, 150, 5, 'pickleBump', { transform: 'rotate(28 100 102)' }, true), c(112, 168, 4, 'pickleBump', { transform: 'rotate(28 100 102)' }, true),
  ],
  fries: [
    r(54, 34, 18, 86, 5, 'fry', { transform: 'rotate(-14 63 77)' }),
    r(76, 20, 18, 96, 5, 'fry', { transform: 'rotate(-5 85 68)' }),
    r(100, 16, 18, 100, 5, 'fry', { transform: 'rotate(4 109 66)' }),
    r(124, 26, 18, 90, 5, 'fry', { transform: 'rotate(13 133 71)' }),
    p('M50 74 Q66 58 84 70 Q100 56 118 70 Q136 58 152 76 L150 92 Q132 100 120 90 Q104 102 90 90 Q72 100 56 90 Z', 'cheese'),
    c(76, 76, 7, 'patty', {}, true), c(108, 72, 7, 'patty', {}, true), c(134, 80, 6, 'patty', {}, true), c(94, 84, 5, 'patty', {}, true),
    p('M36 92 Q100 122 164 92 L148 188 H52 Z', 'carton'),
    line('M58 150 H142', 'cream', 7, '2 14'),
  ],
  noodles: [
    r(118, 4, 11, 96, 5.5, 'chopstick', { transform: 'rotate(22 123 52)' }),
    r(138, 12, 11, 90, 5.5, 'chopstick', { transform: 'rotate(34 143 57)' }),
    p('M44 80 Q50 42 100 40 Q150 42 156 80 Z', 'noodle'),
    line('M60 72 Q74 52 90 68 T120 64 T146 72', 'noodleLine', 3.5),
    line('M70 58 Q84 46 100 56 T130 52', 'noodleLine', 3.5),
    c(84, 50, 5, 'nut', {}, true), c(118, 48, 5, 'nut', {}, true), c(70, 66, 4, 'lettuce', {}, true), c(132, 62, 4, 'lettuce', {}, true),
    p('M30 60 L60 72 L44 80 Z', 'takeout'),
    p('M170 60 L140 72 L156 80 Z', 'takeout'),
    p('M40 78 H160 L146 188 H54 Z', 'takeout'),
    c(100, 132, 20, 'carton'),
  ],
  steak: [
    p('M40 70 C40 40 90 30 120 40 C160 52 178 80 168 116 C160 150 120 172 84 166 C46 160 26 130 32 104 C34 90 40 84 40 70 Z', 'baconFat'),
    p('M54 76 C56 54 92 46 118 54 C150 64 162 88 154 114 C146 142 116 156 86 152 C58 148 42 126 46 106 C48 94 54 88 54 76 Z', 'meatball'),
    line('M66 92 L100 136 M88 72 L128 128 M116 64 L148 106', 'chocDark', 6),
    p('M138 150 Q164 132 182 148 Q164 166 138 150 Z', 'basil'),
  ],
  // A snack pack: rolled turkey, cheese cubes and almonds in a tray.
  pack: [
    r(14, 40, 172, 128, 22, 'jar'),
    r(26, 52, 70, 104, 14, 'white'),
    r(104, 52, 70, 48, 14, 'white'),
    r(104, 108, 70, 48, 14, 'white'),
    e(61, 80, 26, 15, 'baconFat'), line('M42 80 Q61 70 80 80', 'bacon', 4),
    e(61, 126, 26, 15, 'baconFat'), line('M42 126 Q61 116 80 126', 'bacon', 4),
    r(112, 62, 22, 22, 4, 'cheese'), r(141, 64, 22, 22, 4, 'cheese', { transform: 'rotate(8 152 75)' }),
    e(124, 132, 11, 7, 'almond', { transform: 'rotate(-20 124 132)' }),
    e(152, 124, 11, 7, 'almond', { transform: 'rotate(15 152 124)' }),
    e(150, 143, 11, 7, 'almond', { transform: 'rotate(-35 150 143)' }),
  ],
  // A baking dish: baked ziti as drawn; mac and cheese recolors it.
  tray: [
    r(4, 80, 30, 20, 10, 'dish'), r(166, 80, 30, 20, 10, 'dish'),
    p('M24 96 H176 L168 160 Q166 176 150 176 H50 Q34 176 32 160 Z', 'dish'),
    line('M50 140 H150', 'cream', 5, '2 14'),
    r(16, 62, 168, 48, 24, 'dish'),
    r(28, 70, 144, 32, 16, 'cheese'),
    c(58, 84, 8, 'sauce', {}, true), c(100, 92, 9, 'sauce', {}, true), c(142, 82, 8, 'sauce', {}, true),
    c(80, 78, 6, 'crust', {}, true), c(122, 90, 7, 'crust', {}, true),
  ],
  // An open pot of something good.
  pot: [
    r(2, 98, 34, 20, 10, 'pot'), r(164, 98, 34, 20, 10, 'pot'),
    p('M22 84 H178 L172 154 Q170 180 144 180 H56 Q30 180 28 154 Z', 'pot'),
    e(100, 84, 80, 20, 'potInside'),
    e(100, 88, 62, 12, 'stew', {}, true),
    line('M48 142 H152', 'cream', 5, '2 14'),
  ],
  // A tub of protein powder.
  tub: [
    r(38, 48, 124, 140, 18, 'tub'),
    r(28, 18, 144, 38, 10, 'tubLid'),
    r(38, 82, 124, 66, 0, 'cream'),
    p('M108 90 L80 120 H98 L92 142 L122 110 H103 Z', 'corn'),
    line('M48 30 V44 M68 30 V44 M88 30 V44 M108 30 V44 M128 30 V44 M150 30 V44', 'white', 3),
  ],
  cookie: [
    e(100, 136, 84, 44, 'chocDark'),
    e(100, 116, 78, 42, 'whip'),
    e(100, 92, 84, 46, 'choc'),
    line('M44 92 A56 28 0 1 1 156 92 A56 28 0 1 1 44 92', 'chocDark', 6, '3 13'),
    e(100, 92, 26, 12, 'chocDark', {}, true),
  ],
  coffee: [
    r(116, 2, 13, 96, 6.5, 'lid', { transform: 'rotate(14 122 50)' }),
    p('M44 40 H156 L142 176 Q140 188 128 188 H72 Q60 188 58 176 Z', 'jar'),
    p('M49 74 H151 L141 174 Q140 184 128 184 H72 Q60 184 59 174 Z', 'coffee'),
    r(66, 60, 34, 34, 7, 'ice', { transform: 'rotate(-12 83 77)' }),
    r(104, 66, 32, 32, 7, 'ice', { transform: 'rotate(16 120 82)' }),
    line('M70 112 L75 160', 'white', 6),
  ],
  ice: [
    r(78, 26, 88, 88, 16, 'ice', { transform: 'rotate(16 122 70)' }),
    r(26, 84, 96, 96, 16, 'ice', { transform: 'rotate(-10 74 132)' }),
    line('M46 116 L50 146 M46 112 L66 108', 'white', 8),
    line('M112 44 L136 51', 'white', 8),
  ],
  riceMound: [
    p('M12 158 C10 92 54 46 100 46 C146 46 190 92 188 158 Q146 178 100 178 Q54 178 12 158 Z', 'rice'),
    ...[[62, 98, 30], [92, 74, -20], [128, 86, 40], [48, 136, -35], [84, 122, 15], [120, 126, -28], [152, 122, 24], [100, 154, -10], [70, 158, 34], [140, 154, -16]]
      .map(([x, y, turn]) => e(x, y, 8, 4, 'grain', { transform: `rotate(${turn} ${x} ${y})` }, true)),
  ],
  // Taco beef: a heap of browned crumbles.
  beef: [
    c(46, 138, 28, 'meatball'), c(154, 138, 28, 'meatball'), c(100, 146, 34, 'patty'),
    c(72, 100, 30, 'patty'), c(128, 98, 31, 'meatball'), c(100, 66, 27, 'patty'),
    c(92, 58, 5, 'chicken', {}, true), c(62, 92, 5, 'chicken', {}, true), c(138, 90, 6, 'chicken', {}, true), c(38, 132, 5, 'chicken', {}, true), c(104, 138, 6, 'chicken', {}, true), c(160, 130, 5, 'chicken', {}, true),
    c(110, 104, 4, 'chili', {}, true), c(80, 118, 4, 'chili', {}, true), c(130, 142, 4, 'chili', {}, true),
  ],
  beans: [
    e(60, 76, 40, 26, 'beans', { transform: 'rotate(-24 60 76)' }),
    e(142, 72, 40, 26, 'beans', { transform: 'rotate(32 142 72)' }),
    e(58, 140, 40, 26, 'beans', { transform: 'rotate(18 58 140)' }),
    e(136, 142, 42, 27, 'beans', { transform: 'rotate(-20 136 142)' }),
    e(48, 70, 12, 6, 'beanLight', { transform: 'rotate(-24 48 70)' }, true), e(134, 60, 12, 6, 'beanLight', { transform: 'rotate(32 134 60)' }, true),
    e(48, 130, 12, 6, 'beanLight', { transform: 'rotate(18 48 130)' }, true), e(124, 136, 12, 6, 'beanLight', { transform: 'rotate(-20 124 136)' }, true),
  ],
  corn: [
    e(100, 90, 42, 82, 'corn', { transform: 'rotate(18 100 100)' }),
    ...[-24, 0, 24].map((x) => line(`M${100 + x} ${30 + Math.abs(x) / 3} V150`, 'cheeseHole', 4, undefined, { transform: 'rotate(18 100 100)' })),
    ...[48, 72, 96, 120].map((y) => line(`M62 ${y} H138`, 'cheeseHole', 4, undefined, { transform: 'rotate(18 100 100)' })),
    p('M100 192 C52 180 42 128 56 92 C74 116 92 140 100 192 Z', 'husk', { transform: 'rotate(18 100 100)' }),
    p('M100 192 C148 180 158 128 144 92 C126 116 108 140 100 192 Z', 'husk', { transform: 'rotate(18 100 100)' }),
  ],
  // A spoonful of something thick: yogurt, or queso with a yellow \`whip\`.
  dollop: [
    p('M22 146 C14 116 48 106 54 92 C50 66 86 62 104 22 C120 40 112 58 128 72 C146 84 142 98 152 106 C184 114 190 138 178 152 Q140 178 100 178 Q48 178 22 146 Z', 'whip'),
    line('M66 98 C86 112 118 108 128 92', 'ink', 4),
    line('M46 132 C78 152 132 148 154 126', 'ink', 4),
  ],
  nacho: [
    p('M126 24 L188 130 Q132 156 74 142 Z', 'nachoSpot'),
    p('M84 40 L150 164 Q82 188 14 162 Z', 'nacho'),
    c(82, 92, 5, 'nachoSpot', {}, true), c(62, 130, 6, 'nachoSpot', {}, true), c(100, 126, 5, 'nachoSpot', {}, true), c(84, 156, 5, 'nachoSpot', {}, true), c(118, 156, 4, 'nachoSpot', {}, true), c(40, 154, 4, 'nachoSpot', {}, true),
  ],
  heart: [
    p('M100 180 C34 134 14 98 22 66 C30 30 74 22 100 58 C126 22 170 30 178 66 C186 98 166 134 100 180 Z', 'tomato'),
    e(58, 68, 15, 9, 'white', { transform: 'rotate(-38 58 68)' }, true),
  ],
  bookmark: [
    p('M54 16 H146 Q158 16 158 28 V184 L100 146 L42 184 V28 Q42 16 54 16 Z', 'milkBlue'),
    p('M84 58 L130 86 L84 114 Z', 'white'),
  ],
  // For Learn.
  book: [
    p('M116 150 V198 L129 187 L142 198 V150 Z', 'ribbon'),
    r(34, 14, 132, 168, 18, 'cover'),
    p('M54 146 H166 V176 H54 Q40 176 40 161 Q40 146 54 146 Z', 'page'),
    line('M60 161 H164', 'ink', 3),
    line('M60 16 V144', 'ink', 4),
    r(80, 42, 66, 58, 10, 'label'),
    line('M94 62 H132 M94 80 H120', 'ink', 6),
  ],
  dumbbell: [
    r(50, 86, 100, 28, 8, 'grip', { transform: 'rotate(-18 100 100)' }),
    r(8, 68, 24, 64, 10, 'iron', { transform: 'rotate(-18 100 100)' }),
    r(168, 68, 24, 64, 10, 'iron', { transform: 'rotate(-18 100 100)' }),
    r(30, 44, 32, 112, 12, 'iron', { transform: 'rotate(-18 100 100)' }),
    r(138, 44, 32, 112, 12, 'iron', { transform: 'rotate(-18 100 100)' }),
    line('M41 62 V100 M149 62 V100', 'white', 5, undefined, { transform: 'rotate(-18 100 100)' }),
  ],
  scale: [
    r(18, 26, 164, 152, 34, 'scaleTop'),
    p('M46 98 A54 54 0 0 1 154 98 Q154 106 146 106 H54 Q46 106 46 98 Z', 'dial'),
    line('M62 88 L70 91 M76 65 L82 72 M100 56 V65 M124 65 L118 72 M138 88 L130 91', 'ink', 4),
    line('M100 97 L119 74', 'needle', 7),
    c(100, 98, 6, 'ink', {}, true),
    r(42, 122, 48, 40, 14, 'scalePad'),
    r(110, 122, 48, 40, 14, 'scalePad'),
  ],
  mousetrap: [
    r(10, 48, 180, 108, 14, 'wood'),
    line('M96 66 H44 Q30 66 30 80 V124 Q30 138 44 138 H96', 'ink', 15),
    line('M96 66 H44 Q30 66 30 80 V124 Q30 138 44 138 H96', 'wire', 6),
    r(84, 56, 20, 92, 9, 'grip'),
    line('M86 74 H102 M86 92 H102 M86 110 H102 M86 128 H102', 'ink', 4),
    p('M116 108 L166 66 Q180 84 178 108 Z', 'cheese'),
    p('M116 108 H178 V134 H116 Z', 'cheeseLight'),
    c(160, 94, 6, 'cheeseHole', {}, true),
    c(136, 121, 6, 'cheeseHole', {}, true),
  ],
  calendar: [
    r(22, 34, 156, 148, 18, 'white'),
    p('M40 34 H160 Q178 34 178 52 V80 H22 V52 Q22 34 40 34 Z', 'month'),
    r(54, 16, 16, 36, 8, 'grip'),
    r(130, 16, 16, 36, 8, 'grip'),
    ...[0, 1, 2].flatMap((row) => [0, 1, 2, 3].map((col): Shape => ({ el: 'rect', a: { x: 40 + col * 32, y: 94 + row * 27, width: 23, height: 19, rx: 5 }, fill: row * 4 + col < 5 ? 'dayDone' : 'day', flat: true }))),
  ],
  calculator: [
    r(38, 10, 124, 180, 20, 'casing'),
    r(54, 28, 92, 42, 9, 'screen'),
    line('M98 41 V58 M108 41 H118 V58 H108 Z M127 41 H137 V58 H127 Z', 'ink', 4),
    ...[0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => r(54 + col * 33, 84 + row * 32, 26, 24, 7, row === 2 && col === 2 ? 'keyEquals' : 'key'))),
  ],
  // A fridge with the freezer on top, a snowflake on it and a list stuck to the door.
  fridge: [
    r(56, 180, 20, 14, 4, 'iron'), r(124, 180, 20, 14, 4, 'iron'),
    r(38, 6, 124, 178, 20, 'fridge'),
    p('M58 6 H142 Q162 6 162 26 V70 H38 V26 Q38 6 58 6 Z', 'fridgeDoor'),
    r(140, 32, 9, 26, 4.5, 'grip'), r(140, 82, 9, 44, 4.5, 'grip'),
    line('M82 20 V56 M66.5 29 L97.5 47 M97.5 29 L66.5 47', 'frost', 6),
    r(58, 92, 50, 58, 5, 'note', { transform: 'rotate(-4 83 121)' }),
    line('M68 112 H96 M69 124 H97 M70 136 H88', 'ink', 4, undefined, { transform: 'rotate(-4 83 121)' }),
    c(82, 92, 8, 'magnet2'),
    c(122, 148, 9, 'magnet'),
  ],
  meatballs: [
    c(52, 138, 38, 'meatball'), c(148, 138, 38, 'meatball'), c(100, 72, 42, 'meatball'),
    p('M62 62 C64 30 92 24 108 28 C132 30 142 48 138 66 Q130 84 122 70 Q112 58 106 78 Q98 96 88 76 Q76 62 62 62 Z', 'sauce'),
    c(40, 126, 5, 'chicken', {}, true), c(60, 150, 5, 'chicken', {}, true), c(138, 128, 5, 'chicken', {}, true), c(160, 148, 5, 'chicken', {}, true), c(78, 94, 5, 'chicken', {}, true), c(122, 92, 5, 'chicken', {}, true),
    p('M100 42 Q110 20 130 26 Q122 46 100 42 Z', 'basil'),
  ],
  // Sliced bread, seen from the cut end.
  loaf: [
    p('M70 168 V92 C50 88 52 42 92 42 H150 C188 42 190 88 172 92 V168 Z', 'bread'),
    p('M50 172 V96 C30 92 32 46 72 46 H130 C168 46 170 92 152 96 V172 Z', 'bread'),
    p('M28 178 V100 C8 96 10 50 50 50 H108 C146 50 148 96 130 100 V178 Z', 'bread'),
    p('M42 164 V104 C26 98 28 66 54 66 H104 C130 66 132 98 116 104 V164 Z', 'crumbSoft'),
  ],
  tortillas: [
    e(100, 150, 88, 30, 'bread'), e(100, 134, 88, 30, 'tortilla'), e(100, 118, 88, 30, 'bread'), e(100, 100, 88, 32, 'tortilla'),
    e(66, 94, 12, 5, 'cakeLight', {}, true), e(116, 84, 10, 4, 'cakeLight', {}, true), e(138, 104, 13, 5, 'cakeLight', {}, true), e(92, 114, 11, 5, 'cakeLight', {}, true),
  ],
  pastaBox: [
    r(50, 12, 100, 176, 10, 'box'),
    r(66, 62, 68, 106, 30, 'pasta'),
    line('M78 76 V154 M89 68 V162 M100 66 V164 M111 68 V162 M122 76 V154', 'cheeseHole', 4),
    r(62, 26, 76, 22, 6, 'cream'),
    line('M74 37 H126', 'ink', 5),
  ],
  sauceJar: [
    r(46, 52, 108, 134, 26, 'sauce'),
    r(54, 22, 92, 36, 9, 'butterSide'),
    r(56, 88, 88, 66, 12, 'cream'),
    c(100, 124, 20, 'tomato'),
    p('M100 108 Q86 92 76 102 Q86 114 100 108 Q114 114 124 102 Q114 92 100 108 Z', 'leaf'),
  ],
} satisfies Record<string, Shape[]>

export type StickerName = keyof typeof STICKERS
