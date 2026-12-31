// Interface icons, drawn with the same thick round line as the stickers.
const ICONS = {
  back: 'M15 5 8 12l7 7',
  next: 'm9 5 7 7-7 7',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  close: 'm5.5 5.5 13 13m0-13-13 13',
  check: 'm4.5 12.5 5 5 10-11',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20.5 20.5',
  spin: 'M20 12a8 8 0 1 1-2.6-5.9M20.5 3v5h-5',
  copy: 'M9 9h11v11H9zM5.5 15H4V4h11v1.5',
  edit: 'M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.500 19 4 20Z',
  out: 'M9 5h10v10M19 5 6 18',
  link: 'M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
  up: 'M7.500 10.500 11 3.500c1.700 0 2.700 1.200 2.400 2.800L12.800 9.500h5.400c1.500 0 2.500 1.400 2.100 2.800l-1.600 6c-.3 1-1.200 1.700-2.200 1.700h-9zM7.500 10.500h-4V20h4z',
  down: 'M16.500 13.500 13 20.500c-1.700 0-2.700-1.200-2.400-2.800l.6-3.200H5.800c-1.500 0-2.500-1.400-2.100-2.800l1.600-6C5.600 4.700 6.500 4 7.500 4h9zM16.500 13.500h4V4h-4z',
  heart: 'M12 20.500C4.500 15 2.800 11.300 3.500 8.200 4.400 4.300 9.500 3.500 12 7.300c2.500-3.800 7.600-3 8.500.9.700 3.100-1 6.800-8.500 12.300Z',
  star: 'm12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z',
  play: 'M7 4.500v15l12-7.500z',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
}

export type IconName = keyof typeof ICONS

export function Icon({ name, fill = false }: { name: IconName; fill?: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}
