import { describe, expect, it } from 'vitest'
import { IDEAS } from '../data/ideas'
import { LESSON_IDS } from '../data/learn'
import { ideaHref, lessonHref, parseRoute } from './route'

describe('parseRoute', () => {
  it('reads each screen', () => {
    expect(parseRoute('')).toEqual({ view: 'ideas' })
    expect(parseRoute('#ideas')).toEqual({ view: 'ideas' })
    expect(parseRoute('#cook')).toEqual({ view: 'cook' })
    expect(parseRoute('#build')).toEqual({ view: 'build' })
    expect(parseRoute('#day')).toEqual({ view: 'day' })
    expect(parseRoute('#learn')).toEqual({ view: 'learn' })
    expect(parseRoute('#/tastes')).toEqual({ view: 'tastes' })
  })

  it('falls back to the ideas', () => {
    expect(parseRoute('#nonsense')).toEqual({ view: 'ideas' })
    expect(parseRoute('#idea-')).toEqual({ view: 'ideas' })
  })

  it('round-trips every lesson, and sends unknown ones to the list', () => {
    for (const id of LESSON_IDS) {
      expect(lessonHref(id)).toMatch(/^#[a-z0-9-]+$/)
      expect(parseRoute(lessonHref(id))).toEqual({ view: 'lesson', id })
    }
    expect(parseRoute('#learn-juggling')).toEqual({ view: 'learn' })
  })

  it('round-trips every recipe, with nothing in the address but letters, digits and hyphens', () => {
    for (const { slug } of [...IDEAS, { slug: 'cooked-hot-honey-rice-ab12' }]) {
      expect(ideaHref(slug)).toMatch(/^#[a-z0-9-]+$/)
      expect(parseRoute(ideaHref(slug))).toEqual({ view: 'idea', slug })
    }
  })
})
