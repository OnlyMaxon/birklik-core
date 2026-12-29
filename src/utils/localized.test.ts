import {describe, it, expect} from 'vitest'
import {localizedText, pickLocalized} from './localized'

describe('localizedText', () => {
  it('кладёт строку во все три языка', () => {
    expect(localizedText('Bakıda mənzil')).toEqual({
      az: 'Bakıda mənzil',
      en: 'Bakıda mənzil',
      ru: 'Bakıda mənzil'
    })
  })

  it('пишет ключ ru даже для пустой строки', () => {
    // ⚠️ Главное свойство: ключ ДОЛЖЕН присутствовать. Именно его отсутствие
    // стирало русский текст при правке с сайта — updateDoc заменяет вложенную
    // карту целиком. Пустая строка и отсутствие ключа выглядят на экране
    // одинаково, поэтому проверяем наличие, а не только значение.
    expect(Object.keys(localizedText('')).sort()).toEqual(['az', 'en', 'ru'])
  })

  it('не теряет непечатное и нелатиницу', () => {
    const value = '  Квартира №5 — «У моря»  '
    expect(localizedText(value).ru).toBe(value)
  })
})

describe('pickLocalized', () => {
  const full = {az: 'Mənzil', en: 'Flat', ru: 'Квартира'}

  it('отдаёт просимый язык', () => {
    expect(pickLocalized(full, 'ru')).toBe('Квартира')
    expect(pickLocalized(full, 'en')).toBe('Flat')
    expect(pickLocalized(full, 'az')).toBe('Mənzil')
  })

  it('пустой az НЕ прячет заполненный en', () => {
    // ⚠️ Ровно это и расходилось: на сайте показывался английский, а в
    // приложении — пустая строка, то есть карточка без заголовка.
    expect(pickLocalized({az: '', en: 'Flat'}, 'az')).toBe('Flat')
    expect(pickLocalized({az: '', en: 'Flat'}, 'ru')).toBe('Flat')
  })

  it('пустую строку пропускает, а не возвращает', () => {
    expect(pickLocalized({az: 'Mənzil', ru: '   '}, 'ru')).toBe('Mənzil')
  })

  it('отдаёт пустоту, когда текста нет ни на одном языке', () => {
    expect(pickLocalized({}, 'az')).toBe('')
    expect(pickLocalized({az: '', en: '', ru: ''}, 'en')).toBe('')
    expect(pickLocalized(null, 'az')).toBe('')
    expect(pickLocalized(undefined, 'az')).toBe('')
  })

  it('неизвестный язык откатывается на az', () => {
    expect(pickLocalized(full, 'tr')).toBe('Mənzil')
  })
})
