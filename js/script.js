const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const slides = [
  ['구독 통합 관리','흩어진 구독,','한곳에 모아요.','이용 중인 서비스와 매달 나가는 구독료를<br>한눈에 확인하세요.'],
  ['결제 일정 및 알림','결제일 전에,','미리 알려드려요.','예정된 자동결제를 놓치지 않도록<br>원하는 시점에 알림을 받아보세요.'],
  ['OTT 콘텐츠 탐색','보고 싶은 콘텐츠,','더 쉽게 찾아요.','내가 구독 중인 OTT를 바탕으로<br>취향에 맞는 콘텐츠를 만나보세요.']
];
let slide = 0;
function show(page) {
  all('section').forEach(section => section.hidden = section.id !== page);
  $('#skip').hidden = page !== 'intro';
  $('#bell').hidden = page !== 'home';
  $('main').className = page;
  if (page === 'intro') {
    const [category, title, emphasis, description] = slides[slide];
    $('#category').textContent = category;
    $('.copy h1').innerHTML = title + '<br><span>' + emphasis + '</span>';
    $('.copy p').innerHTML = description;
    all('.preview').forEach((item,i) => item.hidden = i !== slide);
    all('.dots i').forEach((item,i) => item.classList.toggle('active', i === slide));
    $('#next').textContent = slide === 2 ? 'MOA 시작하기' : '다음';
  }
  window.scrollTo(0,0);
}
function moveSlide(direction) {
  const target = slide + direction;
  if (target < 0 || target >= slides.length) return;
  slide = target;
  show('intro');
}
$('#next').onclick = () => slide === slides.length - 1 ? show('login') : moveSlide(1);

const intro = $('#intro');
let swipeStart = null;
intro.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 && !event.target.closest('button')
    ? event.touches[0] : null;
}, { passive: true });
intro.addEventListener('touchcancel', () => { swipeStart = null; });
intro.addEventListener('touchend', event => {
  const start = swipeStart;
  swipeStart = null;
  if (!start || intro.hidden || event.touches.length) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  moveSlide(dx < 0 ? 1 : -1);
}, { passive: true });
$('#skip').onclick = () => show('login');
$('#back').onclick = () => {
  slide = 0;
  show('intro');
};
all('.social button').forEach(button => button.onclick = () => {
  location.href = 'subscriptions.html#home';
});
all('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

function rows(id, data) {
  $(id).innerHTML = data.map(([symbol,title,detail,value]) =>
    `<div class="row">${symbol}<div>${title}<small>${detail}</small></div>${value}</div>`).join('');
}
rows('#sample', [
  ['play','영상 스트리밍','매월 8일','13,500원'],
  ['music-2','음악 스트리밍','매월 15일','14,900원'],
  ['sparkle','콘텐츠 멤버십','매월 24일','9,900원']
].map(([name,...data]) => [`<i>${icon(name)}</i>`,...data]));
$('#dates').innerHTML = [...'일월화수목금토',29,30,...Array.from({length:31},(_,i)=>i+1)]
  .map(day => `<span class="${day===24?'selected':''}">${day}${[8,15].includes(day)?'<b>+1</b>':''}</span>`).join('');
show('intro');
