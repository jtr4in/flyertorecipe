import { describe, expect, it } from 'vitest'
import { flippUrl } from './stores'

describe('flippUrl', () => {
  it('opens the one ad in your area, so regional flyers are not shown as expired', () => {
    expect(flippUrl({ dealId: 'f1048227931' }, 'k4a 1a1')).toBe('https://flipp.com/en-ca/item/1048227931?postal_code=K4A1A1')
  })
  it('falls back to the whole flyer', () => {
    expect(flippUrl({ dealId: 'x9', flyerId: 7654321 }, 'K4A1A1')).toBe('https://flipp.com/en-ca/weekly_ad/7654321?postal_code=K4A1A1')
  })
  it('leaves out a postal code that is not one', () => {
    expect(flippUrl({ dealId: 'f12' }, 'Ottawa')).toBe('https://flipp.com/en-ca/item/12')
    expect(flippUrl({ dealId: 'x' })).toBe(null)
  })
  it('opens the ad in the Flipp app on a phone, through the same link Flipp share links use', () => {
    for (const ua of ['Mozilla/5.0 (Linux; Android 14; Pixel 8)', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)']) {
      const url = new URL(flippUrl({ dealId: 'f1052918822', flyerId: 8222010 }, 'K4A 4S2', ua))
      expect(url.origin + url.pathname).toBe('https://click.flipp.com/h8pE')
      expect(url.searchParams.get('af_dp')).toBe('com.wishabi.flipp://')
      const action = new URL(url.searchParams.get('deep_link_value'))
      expect(action.origin + action.pathname).toBe('https://flipp.com/action')
      expect(Object.fromEntries(action.searchParams)).toEqual({ type: 'flyer_view', flyer_id: '8222010', postal_code: 'K4A4S2', command: 'zoom', flyer_item_id: '1052918822' })
      expect(url.searchParams.get('af_android_url')).toBe('https://flipp.com/en-ca/item/1052918822?postal_code=K4A4S2')
    }
  })
  it('keeps the plain web page on a computer', () => {
    expect(flippUrl({ dealId: 'f1', flyerId: 2 }, 'K4A4S2', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('https://flipp.com/en-ca/item/1?postal_code=K4A4S2')
  })
})
