/**
 * Разбор ответа обратного геокодера — ОДИН на сайт и приложение.
 *
 * ## Зачем
 *
 * Человек ставит точку пальцем или щелчком, и поле адреса заполняется тем, что
 * вернул Nominatim. Что именно туда попадёт, решали две разные реализации:
 *
 * ```
 * сайт        короткое имя: village → suburb → city_district → county →
 *             city → town → первая часть display_name
 * приложение  display_name ЦЕЛИКОМ
 * ```
 *
 * ⚠️ Разница видна сразу и выглядит как неряшливость приложения. На одну и ту
 * же точку в Мярдякане сайт подставлял «Mərdəkan», а приложение —
 * «Baku Electronics, Almas İldırım \ Yesenin küç., Mərdəkan, 1044, Azərbaycan».
 * Этот блок уезжал в объявление как адрес. Найдено владельцем на сборке 1.0.19.
 *
 * ⚠️ Вдобавок у приложения не было ДВУХ проверок, которые есть у сайта: что
 * точка вообще в Азербайджане и что ответ очищен. Первое важнее: карту можно
 * сдвинуть за границу, и адрес заполнился бы чужой страной.
 */

/** Ответ Nominatim с `addressdetails=1` — только то, что мы читаем. */
export interface ReverseGeocodeResponse {
  display_name?: unknown
  address?: {
    village?: unknown
    suburb?: unknown
    city_district?: unknown
    county?: unknown
    city?: unknown
    town?: unknown
    country?: unknown
    country_code?: unknown
  }
}

/**
 * Очистка ответа чужой службы.
 *
 * ⚠️ Строка идёт прямо в поле формы и дальше в документ объявления, а оттуда на
 * публичную страницу. Разметку и обработчики событий вырезаем, длину режем:
 * доверять содержимому чужого ответа нельзя, даже когда он правдоподобен.
 */
function sanitize(input: unknown): string {
  if (typeof input !== 'string') return ''
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, 255)
}

/**
 * Короткий адрес по ответу обратного геокодера. Пусто — подставлять нечего.
 *
 * ⚠️ Порядок полей не случайный, он от мелкого к крупному: посёлок точнее
 * района, район точнее города. Человек ставит точку на доме, и ему нужно
 * название места, а не вся цепочка до страны.
 *
 * ⚠️ Пусто возвращается и тогда, когда точка ВНЕ Азербайджана. Промолчать тут
 * правильнее, чем заполнить поле чужой страной: написанное человеком важнее
 * того, что вернул справочник.
 */
export function reverseAddressFrom(data: ReverseGeocodeResponse | null | undefined): string {
  if (!data || typeof data !== 'object') return ''

  const address = data.address
  if (!address || typeof address !== 'object') return ''

  const inAzerbaijan =
    address.country === 'Azerbaijan' ||
    (typeof address.country_code === 'string' && address.country_code.toLowerCase() === 'az')
  if (!inAzerbaijan) return ''

  const head =
    typeof data.display_name === 'string' ? data.display_name.split(',')[0] : ''

  const candidates = [
    address.village,
    address.suburb,
    address.city_district,
    address.county,
    address.city,
    address.town,
    head
  ]

  for (const candidate of candidates) {
    const value = sanitize(candidate)
    if (value) return value
  }

  return ''
}
