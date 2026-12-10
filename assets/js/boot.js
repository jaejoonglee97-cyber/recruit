// 앱 모듈을 끝내 불러오지 못하면 '불러오는 중…'에 멈추지 않고 다시 시도할 수 있게 한다.
(function () {
  function fail() {
    var b = document.querySelector('#app .boot');
    if (!b) return;
    b.innerHTML = '';
    b.appendChild(document.createTextNode('화면을 불러오지 못했습니다. 네트워크 상태를 확인한 뒤 다시 시도해 주십시오. '));
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn btn--primary btn--sm'; btn.textContent = '다시 불러오기';
    btn.addEventListener('click', function () { location.reload(); });
    b.appendChild(btn);
  }
  setTimeout(fail, 12000);
})();
