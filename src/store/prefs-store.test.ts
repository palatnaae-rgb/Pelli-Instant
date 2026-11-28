import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_XMP_MAPPING, migratePrefs, usePrefsStore, xmpExportMapping } from './prefs-store'

const v1Mapping = { rating: { selected: 4, toReview: 0, rejected: -1 }, label: { selected: 'blue', toReview: 'none', rejected: 'red' } }

describe('preferences', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
    usePrefsStore.setState({ xmpMapping: DEFAULT_XMP_MAPPING })
  })

  it('brings the export mapping of earlier versions up to date', () => {
    const migrated = migratePrefs({ thumbSize: 240, xmpMapping: v1Mapping })
    expect(migrated.thumbSize).toBe(240)
    // Their stars and colours stay. The old name set is pinned at boot.
    expect(migrated.xmpMapping).toEqual({ ...v1Mapping, labelLanguage: null })
    expect(migratePrefs({ xmpMapping: { ...v1Mapping, labelLanguage: 'de' } }).xmpMapping?.labelLanguage).toBe('de')
    expect(migratePrefs({ xmpMapping: { ...v1Mapping, labelLanguage: 'ja' } }).xmpMapping?.labelLanguage).toBeNull()
    expect(migratePrefs({ xmpMapping: { rating: { selected: 5 } } }).xmpMapping).toEqual({
      ...DEFAULT_XMP_MAPPING,
      rating: { ...DEFAULT_XMP_MAPPING.rating, selected: 5 },
    })
    expect(migratePrefs(null).xmpMapping).toEqual(DEFAULT_XMP_MAPPING)
  })

  it('loads the preferences an earlier version saved', async () => {
    const saved = new Map([['pelli-cull:prefs', JSON.stringify({ state: { thumbSize: 240, xmpMapping: v1Mapping }, version: 1 })]])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    })
    vi.resetModules()
    const { usePrefsStore: fresh } = await import('./prefs-store')
    expect(fresh.getState().thumbSize).toBe(240)
    expect(fresh.getState().xmpMapping).toEqual({ ...v1Mapping, labelLanguage: null })
    fresh.getState().setLabelLanguage('nl')
    const stored = JSON.parse(saved.get('pelli-cull:prefs') ?? '{}')
    expect(stored.version).toBe(2)
    expect(stored.state.xmpMapping).toEqual({ ...v1Mapping, labelLanguage: 'nl' })
  })

  it('ignores the support card keys a test build saved', async () => {
    const legacy = { thumbSize: 240, xmpMapping: DEFAULT_XMP_MAPPING, exportsDone: 7, supportCardShown: true }
    const saved = new Map([['pelli-cull:prefs', JSON.stringify({ state: legacy, version: 2 })]])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    })
    vi.resetModules()
    const { usePrefsStore: fresh } = await import('./prefs-store')
    expect(fresh.getState().thumbSize).toBe(240)
    fresh.getState().setSounds(false)
    const stored = JSON.parse(saved.get('pelli-cull:prefs') ?? '{}')
    expect(stored.state.sounds).toBe(false)
    expect(stored.state).not.toHaveProperty('exportsDone')
    expect(stored.state).not.toHaveProperty('supportCardShown')
  })

  it('keeps the effective name set from 1.1.1 across language switches and restarts', async () => {
    const saved = new Map([['pelli-cull:prefs', JSON.stringify({ state: { thumbSize: 240, xmpMapping: { ...v1Mapping, labelLanguage: null } }, version: 2 })]])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    })
    vi.resetModules()
    const { usePrefsStore: first } = await import('./prefs-store')
    first.getState().initializeLabelLanguage('fr')
    expect(xmpExportMapping(first.getState().xmpMapping)).toEqual({ ...v1Mapping, labelLanguage: 'fr' })

    vi.resetModules()
    const { usePrefsStore: restarted } = await import('./prefs-store')
    restarted.getState().initializeLabelLanguage('ru')
    expect(restarted.getState().thumbSize).toBe(240)
    expect(xmpExportMapping(restarted.getState().xmpMapping)).toEqual({ ...v1Mapping, labelLanguage: 'fr' })
    expect(JSON.parse(saved.get('pelli-cull:prefs') ?? '{}').version).toBe(2)
  })

  it('starts with shared English labels and honors an explicit choice', () => {
    const prefs = usePrefsStore.getState()
    prefs.initializeLabelLanguage('')
    expect(xmpExportMapping(usePrefsStore.getState().xmpMapping)).toEqual({ ...DEFAULT_XMP_MAPPING, labelLanguage: 'en' })
    prefs.setLabelLanguage('ru')
    prefs.initializeLabelLanguage('en')
    prefs.setXmpMapping('toReview', { label: 'blue' })
    expect(xmpExportMapping(usePrefsStore.getState().xmpMapping)).toMatchObject({ labelLanguage: 'ru', label: { toReview: 'blue' } })
  })
})
