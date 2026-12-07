import assert from 'node:assert/strict'
import test from 'node:test'
import { featuredPartnerConfig } from '../src/data/featuredPartners.js'
import { erasmusGrantGroups, getPracticalInfo, localizeAmount, practicalInfoByErasmusCode } from '../src/data/practicalInfo.js'

test('every featured partner has practical information with official links', () => {
  for (const { erasmusCode } of featuredPartnerConfig) {
    const info = getPracticalInfo(erasmusCode)
    assert.ok(info, `missing practical info for ${erasmusCode}`)
    assert.ok(info.grant, `missing grant group for ${erasmusCode}`)
    assert.ok(info.housing.en.length > 0 && info.housing.el.length > 0)
    assert.ok(info.costs.rows.length > 0, `missing cost breakdown for ${erasmusCode}`)
    assert.ok(info.costs.total)
    assert.ok(info.costs.source.url.startsWith('https://'))
    for (const row of info.costs.rows) assert.ok(row.label.en && row.label.el && row.amount)
    assert.ok(info.links.length > 0)
    assert.ok(info.links.every(({ url }) => url.startsWith('https://')))
  }
})

test('grant groups follow the IKY 2026 country groups', () => {
  const expectedGroup = { 'B GENT 01': 1, 'A WIEN 05': 1, 'SK BRATISL 02': 2, 'SK BANSKA 01': 2, 'LV RIGA 01': 2, 'BG SOFIA 06': 3 }
  for (const [code, group] of Object.entries(expectedGroup)) {
    assert.equal(practicalInfoByErasmusCode[code].grantGroup, group, code)
  }
  assert.deepEqual(Object.values(erasmusGrantGroups).map(({ monthlyEur }) => monthlyEur), [580, 530, 480])
})

test('unknown partners get no invented practical information', () => {
  assert.equal(getPracticalInfo('XX NOWHERE 01'), null)
})

test('amounts are shown in Greek when the Greek interface is selected', () => {
  assert.equal(localizeAmount('about €380', 'el'), 'περίπου €380')
  assert.equal(localizeAmount('€132–€294 per semester', 'el'), '€132–€294 ανά εξάμηνο')
  assert.equal(localizeAmount('€1,200–€1,800', 'el'), '€1.200–€1.800')
  assert.equal(localizeAmount('about €380', 'en'), 'about €380')
})
