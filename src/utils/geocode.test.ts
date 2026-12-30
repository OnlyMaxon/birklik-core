import {describe, expect, it} from 'vitest'
import {reverseAddressFrom} from './geocode'

/**
 * ⚠️ Проверяется то, что РАЗОШЛОСЬ между сайтом и приложением: сайт подставлял
 * короткое имя места, приложение — `display_name` целиком. Владелец увидел это
 * на сборке 1.0.19 как «на сайте плавно, в приложении нет».
 */
describe('reverseAddressFrom', () => {
  const merdekan = {
    display_name: 'Baku Electronics, Almas İldırım küç., Mərdəkan, 1044, Azərbaycan',
    address: {
      suburb: 'Mərdəkan',
      city: 'Bakı',
      country: 'Azerbaijan',
      country_code: 'az'
    }
  }

  it('берёт короткое имя, а не весь display_name', () => {
    expect(reverseAddressFrom(merdekan)).toBe('Mərdəkan')
  })

  it('мелкое точнее крупного: посёлок важнее города', () => {
    expect(
      reverseAddressFrom({
        address: {village: 'Buzovna', city: 'Bakı', country_code: 'az'}
      })
    ).toBe('Buzovna')
  })

  it('без подробностей откатывается на первую часть display_name', () => {
    expect(
      reverseAddressFrom({
        display_name: 'Nizami küçəsi, Bakı, Azərbaycan',
        address: {country_code: 'az'}
      })
    ).toBe('Nizami küçəsi')
  })

  it('ВНЕ Азербайджана отдаёт пусто, а не чужой адрес', () => {
    // Карту можно сдвинуть за границу — поле адреса заполнять чужой страной
    // нельзя: написанное человеком важнее ответа справочника.
    expect(
      reverseAddressFrom({
        display_name: 'Tbilisi, Georgia',
        address: {city: 'Tbilisi', country: 'Georgia', country_code: 'ge'}
      })
    ).toBe('')
  })

  it('чистит разметку из чужого ответа', () => {
    expect(
      reverseAddressFrom({
        address: {village: '<script>alert(1)</script>Qala', country_code: 'az'}
      })
    ).toBe('alert(1)Qala')
  })

  it('режет слишком длинное', () => {
    const long = 'я'.repeat(400)
    expect(reverseAddressFrom({address: {village: long, country_code: 'az'}}).length).toBe(255)
  })

  it('переживает пустой и негодный ответ', () => {
    expect(reverseAddressFrom(null)).toBe('')
    expect(reverseAddressFrom(undefined)).toBe('')
    expect(reverseAddressFrom({})).toBe('')
    expect(reverseAddressFrom({display_name: 'Bakı'})).toBe('')
  })
})
