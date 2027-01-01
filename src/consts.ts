// 사이트 전체에서 쓰는 정보입니다. 여기만 고치면 모든 페이지에 반영됩니다.

export const SITE_TITLE = '커넥트모바일 선후불개통센터';
export const SITE_DESCRIPTION = '선불·알뜰 요금제 휴대폰 개통을 빠르고 간편하게. 커넥트모바일 선후불개통센터입니다.';

// 연락처 및 사업자 정보
export const PHONE = '010-2848-6849';
export const PHONE_LINK = 'tel:01028486849';
export const KAKAO_URL = 'http://pf.kakao.com/_QKvfX';
export const KAKAO_CHAT_URL = 'http://pf.kakao.com/_QKvfX/chat';
export const SELF_ACTIVATION_URL = 'https://www.n-telecom.co.kr/connect';
// 셀프개통을 신청한 뒤 결과를 보는 화면이에요(셀프개통 페이지 메뉴 이름 그대로 적어요).
// 2026-12-25에 처음 온 휴대폰처럼 열어 봤어요: 통신망(KT, LG), 이름, 인증 전화번호를 넣고 문자로 인증하는 화면이고, 접수번호 칸은 없어요.
// 앤텔레콤이 주소나 메뉴 이름을 바꾸면 여기를 고치고, 글 두 편(self-activation-check-result, prepaid-activation-day-todo)은 손으로 따로 고쳐요. 바깥 링크라 check:links가 살펴보지 않아요.
// /guide/ 의 "오늘 할 일" 체크 카드(src/data/afterTodo.ts)도 같이 봐요. 단추 글과 주소는 여기 값을 그대로 쓰지만, 카드의 글은 글 prepaid-activation-day-todo 와 같아야 해서 그 글을 고치면 카드도 고쳐요.
export const LOOKUP_NAME = '개통내역 조회';
export const LOOKUP_MENU = `고객센터 → ${LOOKUP_NAME}`;
export const LOOKUP_URL = `${SELF_ACTIVATION_URL}/view/check/signcheck_selfopen.aspx`;
export const ADDRESS = '전국 어디서나 비대면 개통 가능';
export const HOURS = '오전 9:00 ~ 오후 10:00';
export const HOLIDAY_NOTE = '명절 연휴에는 개통이 일부 제한될 수 있어요.';
export const BUSINESS_NO = '499-37-01511';
export const BUSINESS_INFO = `상호: 커넥트모바일 | 대표자: 김정욱 | 사업자등록번호: ${BUSINESS_NO}`;
export const REPRESENTATIVE = '김정욱';
export const EMAIL = 'jungwook.kim01@gmail.com';
export const BIZ_ADDRESS = '서울특별시 금천구 가산동 234-34 (두산로9길 66)';
// 앤텔레콤 공식 사이트(info.n-telecom.co.kr)에 올라와 있는 커넥트모바일 사전승낙서 쪽이에요.
// 2026-12-08 사장님이 알려 준 주소이고, 같은 날 열어서 확인했어요: 로그인 없이 열리고,
// 승인판매점 이름, 주소, 승낙일(2026년 9월 29일), 왼쪽 위 번호가 public/trust/sajeon-seungnak.webp와 같아요.
// 앤텔레콤이 쪽 주소를 바꾸면 이 주소도 같이 바꿔야 해요(바깥 링크라 check:links가 살펴보지 않아요).
export const PRECON_CERT_URL = 'https://info.n-telecom.co.kr/ntelecom-asp/customers/event_view.aspx?idx=631';

// 앤텔레콤 공식 요금제 페이지와 사이트 요금 데이터를 마지막으로 대조한 날(모두 같을 때만 scripts/stamp-verified.mjs가 갱신합니다)
export const PRICES_VERIFIED = '2027-01-01';

// 월간 소식 글의 최신 주소(매달 새 소식을 올릴 때 이 값을 바꿉니다)
export const LATEST_NEWS = '/blog/news-2026-12/';
export const GA_ID = 'G-ESSXNKWHDS';
export const NAVER_WA_ID = '12264ddd1f1df90';
export const ACTIVATION_CODE = '2936849';
