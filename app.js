const form = document.getElementById('search-form');
const dateInput = document.getElementById('date-input');
const searchBtn = document.getElementById('search-btn');
const todayBtn = document.getElementById('today-btn');
const loadMoreBtn = document.getElementById('load-more-btn');
const nextCard = document.getElementById('next-card');
const nextName = document.getElementById('next-name');
const nextDate = document.getElementById('next-date');
const nextDday = document.getElementById('next-dday');
const resultSection = document.getElementById('result-section');
const resultBody = document.getElementById('result-body');
const resultMeta = document.getElementById('result-meta');
const placeholderCard = document.getElementById('placeholder-card');
const statusEl = document.getElementById('status');

let fetcher = null;
let totalLoaded = 0;
let isLoading = false;

function setToday() {
  dateInput.value = formatYmd(new Date());
}

function setStatus(message, isError = false) {
  if (!message) {
    statusEl.hidden = true;
    statusEl.textContent = '';
    statusEl.classList.remove('status-error');
    return;
  }

  statusEl.hidden = false;
  statusEl.textContent = message;
  statusEl.classList.toggle('status-error', isError);
}

function setLoading(loading) {
  isLoading = loading;
  searchBtn.disabled = loading;
  loadMoreBtn.disabled = loading;
  searchBtn.textContent = loading ? '조회 중…' : '공휴일 조회';
}

function formatDday(daysLeft) {
  if (daysLeft === 0) return 'D-Day';
  return `D-${daysLeft}`;
}

function renderNextHoliday(holiday) {
  nextName.textContent = holiday.name;
  nextDate.textContent = holiday.dateLabel;
  nextDday.textContent = formatDday(holiday.daysLeft);
  nextCard.classList.toggle('is-substitute', holiday.isSubstitute);
  nextCard.hidden = false;
}

function appendRows(holidays) {
  const fragment = document.createDocumentFragment();

  holidays.forEach((holiday) => {
    const row = document.createElement('tr');
    if (holiday.isSubstitute) {
      row.classList.add('row-substitute');
    }
    row.innerHTML = `
      <td class="col-name">${escapeHtml(holiday.name)}</td>
      <td class="col-date">${escapeHtml(holiday.dateLabel)}</td>
      <td class="col-dday">${escapeHtml(formatDday(holiday.daysLeft))}</td>
    `;
    fragment.appendChild(row);
  });

  resultBody.appendChild(fragment);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function updateMeta() {
  resultMeta.textContent = `${totalLoaded}건 표시 · 10건씩 불러오기`;
}

function showResults() {
  placeholderCard.hidden = true;
  resultSection.hidden = false;
}

function resetResults() {
  resultBody.innerHTML = '';
  totalLoaded = 0;
  nextCard.hidden = true;
  resultSection.hidden = true;
  placeholderCard.hidden = false;
  loadMoreBtn.hidden = true;
}

async function loadBatch(isInitial = false) {
  if (!fetcher || isLoading) return;

  setLoading(true);
  setStatus(isInitial ? '공휴일을 불러오는 중…' : '다음 10건을 불러오는 중…');

  try {
    const batch = await fetcher.nextBatch();

    if (batch.length === 0) {
      if (isInitial) {
        resetResults();
        setStatus('기준 날짜 이후 공휴일이 없습니다.', true);
      } else {
        setStatus('더 이상 불러올 공휴일이 없습니다.');
        loadMoreBtn.hidden = true;
      }
      return;
    }

    if (isInitial) {
      resultBody.innerHTML = '';
      totalLoaded = 0;
      renderNextHoliday(batch[0]);
    }

    appendRows(batch);
    totalLoaded += batch.length;
    showResults();
    updateMeta();

    loadMoreBtn.hidden = !fetcher.hasMore();
    setStatus('');
  } catch (error) {
    if (isInitial) {
      resetResults();
    }
    setStatus(error.message, true);
  } finally {
    setLoading(false);
  }
}

async function handleSearch(event) {
  event.preventDefault();

  const dateValue = dateInput.value;

  if (!dateValue) {
    setStatus('날짜를 선택해 주세요.', true);
    return;
  }

  fetcher = createHolidayFetcher(dateValue);
  await loadBatch(true);
}

form.addEventListener('submit', handleSearch);
todayBtn.addEventListener('click', setToday);
loadMoreBtn.addEventListener('click', () => loadBatch(false));

setToday();
