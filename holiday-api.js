const PAGE_SIZE = 10;

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatYmd(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const day = DAY_NAMES[date.getDay()];
  return `${y}년 ${m}월 ${d}일 (${day})`;
}

function daysBetween(fromDate, toDate) {
  const from = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const to = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

function createHolidayFetcher(baseDateStr) {
  const baseDate = parseLocalDate(baseDateStr);
  const upcoming = KOREAN_HOLIDAYS
    .filter((item) => item.date >= baseDateStr)
    .map((item) => ({
      name: item.name,
      date: parseLocalDate(item.date),
      isSubstitute: Boolean(item.isSubstitute),
    }));

  let cursor = 0;

  return {
    async nextBatch() {
      await new Promise((resolve) => setTimeout(resolve, 150));

      const slice = upcoming.slice(cursor, cursor + PAGE_SIZE);
      cursor += PAGE_SIZE;

      return slice.map((item) => ({
        name: item.name,
        date: item.date,
        dateLabel: formatDisplayDate(item.date),
        daysLeft: daysBetween(baseDate, item.date),
      }));
    },
    hasMore() {
      return cursor < upcoming.length;
    },
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PAGE_SIZE,
    parseLocalDate,
    formatYmd,
    formatDisplayDate,
    daysBetween,
    createHolidayFetcher,
  };
}
