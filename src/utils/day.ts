import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/zh-tw'
import 'dayjs/locale/en'

import relativeTime from 'dayjs/plugin/relativeTime'
// import calendar from 'dayjs/plugin/calendar'
import isToday from 'dayjs/plugin/isToday'
import isYesterday from 'dayjs/plugin/isYesterday'

dayjs.extend(relativeTime)
// dayjs.extend(calendar)
dayjs.extend(isToday)
dayjs.extend(isYesterday)

export default dayjs
