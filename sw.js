/* 꿀잼파일 서비스 워커
 * - 앱 껍데기(index.html·manifest·아이콘)는 캐시해 두고 바로 띄운다.
 * - data/videos.json 은 네트워크 우선: 새 목록을 먼저 받고, 네트워크가 없을 때만 마지막 목록을 쓴다.
 * - 유튜브 영상(iframe)·썸네일은 캐시하지 않는다. 원본은 항상 유튜브에서 직접 재생된다.
 */
const CACHE_NAME = 'fun-file-v32'; // v32: 새 영상 10편 추가(총 165편) — 뜬뜬 핑계고 EP.108·109·110·126, 피식대학 추구미가권인하 1화, 스튜디오 와플 덜 지니어스 EP.1·3·9, 숏박스(카운트다운·아 하와이안 피자를 왜 시켜) (oEmbed 200 + 임베드 실제 재생 검증) // v31: 새 영상 10편 추가(총 155편) — 피식대학(노래가 안주다 원진·피식쇼 박재범·안 물어본 걸 묻다 강동원)·뜬뜬(깡촌캉스 EP.1·핑계고 EP.107·풍향고 EP.3)·스튜디오 와플(덜 지니어스 EP.5·6·7·11) (oEmbed 200 + 임베드 실제 재생 검증) // v30: 새 영상 7편 추가(총 145편) — 피식대학 토크 「너드남과 사귀려면 이거는 참아야 한다」·숏박스(대저택·출근 준비·재현고 2학년 5반·박진영·사진만 찍고 가자·대형 마트) (oEmbed 200 + 임베드 실제 재생 검증) · v29: 쿠팡 파트너스 링크를 공식 딥링크(link.coupang.com/re/AFFSRP?pageKey={q}&lptag=AF1925764)로 원상복구 · v28: 새 영상 10편 추가(총 138편) — 덜 지니어스2 EP.2·조곽미녀 EP.06~07·봉고 라이브 EP.7~9·숏박스(계곡·막국수 하나 더 주세요·육아·좀 따끔해요) (oEmbed 200 + 임베드 실제 재생 검증) · v27: 새 영상 10편 추가(총 128편) — 피식 인터뷰(조혜련)·뜬뜬 핑계고 시상식 선공개·덜 지니어스2 EP.1~3·2+2·조곽미녀 EP.04~05·숏박스(보드게임·야근·0분인데 왜 안 나가) (oEmbed 200 + 임베드 실제 재생 검증) · v26: 중앙 house_ads 자사 정예 앱 7종(서식왕·세모판·운명·루미·모찌 캣 머지·별빛 용병단·스팟ON) + 쿠팡 카드 교차 배치(영상→쿠팡→서식왕→…)·카드 프레임 정리 · v25: 새 영상 10편 추가(총 118편) — 숏박스(크리스마스·비하인드·첫 추석)·mini핑계고 EP.25·덜 지니어스2 EP.5~8·10·조곽미녀 EP.03 (oEmbed 200 + 임베드 실제 재생 검증) · v24: 새 영상 10편 추가(총 108편) — 핑계고 EP.111~114·풍향중 EP.3·피식 인터뷰(김심야·언에듀케이티드 키드·정윤하)·덜 지니어스2 EP.11~12 · v23: 새 영상 10편 추가(총 98편) — 핑계고 EP.115·풍향중 EP.1~2·피식 인터뷰(래니 준·윤후)·남자도 예뻐질 수 있는가·조곽미녀 EP.02·덜 지니어스 EP.12·숏박스(이 가격에 이만한 매물 없어요·엔믹스) (oEmbed 200 + 임베드 실제 재생 검증) · v22: 새 영상 10편 추가(총 88편) — 핑계고 EP.116~118·라면 먹고 올래 EP.2·피식 인터뷰(이선민·니요)·음지란 무엇인가·조곽미녀 EP.01·덜 지니어스2 EP.9·숏박스 집콕 · v21: 새 영상 10편 추가(총 78편) — 깡촌캉스2 EP.1~4·제4회 핑계고 시상식·추구미가권인하 4화·10화·피식 인터뷰·조곽미녀 EP.08·숏박스 주말 당직 · v20: 상단 구글 로그인 버튼 제거 · v19: 목록 아래 쿠팡 파트너스(AF1925764) 장르별 한 줄 배너 ·  // v18: 목록 머리줄에 👀 오늘 방문자 수 추가 ·  // v17: 표지 업그레이드 — 장르 일러스트 표지·새 스플래시(탭으로 닫기) · v16: 광고 링크를 중앙 스위치(ads.json)에서 읽어 스토어 출시 시 자동 전환 · 크로스 광고 6개 앱(서식왕·급똥·오늘도 심장ON·세모판·고기없소·자재SOS) 순환 //  // v14: 새 영상 10편 추가(총 68편) — 임베드 재생 150으로 막힌 1편(추구미가 권인하 1화) 목록에서 제외 // v11: 새 버전이 깔려도 보는 중에는 새로고침하지 않음(앱을 벗어날 때 조용히 적용) + 새로고침 뒤 보던 영상·보던 지점 이어보기 + 유튜브가 스스로 멈추면 다시 걸기 // v10: 영상 안 시간 시크 바(유튜브 빨간 타임라인) — 하단 줄을 영상 속 위치 바로 바꿈(끌거나 눌러 그 지점으로, 0:22 / 15:03), 분할은 영상 아래 띠·전체화면은 광고 '건너뛰기' 자리를 비움 // v9: 10초 뒤로·앞으로 버튼 + 유튜브식 두 번 탭 시크·전체화면 보던 영상 유지 // v8: 급똥 광고 문구를 새 긴급 모드에 맞춤 — 카드·배너·전체화면 한 줄에 화장실·편의점·약국·카페·로또판매점 // v7: 목록에서 영상으로 들어가면 처음부터 분할(위 영상·아래 목록) + 가로 전체화면 아래 급똥·서식왕 한 줄 광고  // v6: 역대 인기(조회수 상위) 영상 14편 추가 // v5: 스킵 구멍을 재생기 기준으로(살짝 잘린 가로 영상도 화면 가장자리 기준) // v4: 유튜브 광고 '건너뛰기' 탭 복구 — 스킵 구멍을 재생기(iframe) 기준으로 계산, 표지(poster)가 탭을 먹지 않게 // v3: 광고를 급똥·서식왕 두 앱으로 정리(다른 앱 항목·복사 아이콘 제거)
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './privacy.html',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './splash.webp',
  './icons/ad-geupddong.png',
  './icons/ad-seosikwang.png',
  './icons/ad-simjangon.png',
  './icons/ad-semopan.png',
  './icons/ad-gogieopso.png',
  './icons/ad-jajaesos.png',
  './pkl-rate.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // 유튜브·카카오 등 다른 사이트는 그대로 둔다 (영상은 절대 캐시하지 않음)
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선(브라우저 캐시도 건너뛰어 항상 최신 HTML), 실패하면 캐시된 앱 껍데기
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 영상 목록: 네트워크 우선, 실패 시 캐시
  if (url.pathname.endsWith('/data/videos.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // 그 밖의 같은 사이트 자원: 캐시 우선
  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request))
  );
});
