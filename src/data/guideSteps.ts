// 셀프개통 화면 따라하기 20단계. 이미지는 public/guide/ 에 있고, 개인정보는 가려서 올렸습니다.
// 단계 설명은 직접 만든 개통 순서 안내를 그대로 옮긴 것입니다. 화면이 바뀌면 이미지와 이 목록을 함께 고치세요.
// tip 은 "이 화면에서 자주 막히는 것" 한 줄과, 그 내용을 자세히 다룬 쪽의 주소입니다(2026-12-04).
// 새로 지어낸 내용이 아니라 자주 묻는 질문(src/data/faqs.ts)과 블로그 글에 이미 있는 내용만 한 줄로 줄였어요.
import { LOOKUP_MENU, LOOKUP_NAME } from '../consts';
export interface GuideStep {
	n: number;
	title: string;
	desc: string;
	imgs: string[];
	tip?: { text: string; href: string; label: string };
}

export const guideSteps: GuideStep[] = [
	{ n: 1, title: '커넥트모바일 개통 사이트 접속', desc: 'QR코드를 스캔하거나 개통 링크에 접속한 뒤, 화면에서 [개통하기]를 선택하세요.', imgs: ['step-01.webp'], tip: { text: '2026년 11월 20일 뒤에 다른 휴대폰을 개통한 적이 있다면 엠세이퍼 가입제한이 걸려 있을 수 있어요. 먼저 확인하고 풀어 주세요.', href: '/msafer/', label: '가입제한 푸는 방법' } },
	{ n: 2, title: '이용할 통신망 선택', desc: '준비한 유심에 맞춰 KT 또는 LG 통신망을 선택하세요.', imgs: ['step-02.webp'], tip: { text: 'KT 바로유심은 KT, LG 모두의 유심 원칩은 LG예요. 고른 통신망과 유심이 같은지 확인해 주세요.', href: '/blog/kt-vs-lg-prepaid/', label: 'KT망과 LG망 고르는 법' } },
	{ n: 3, title: '가입 정보 입력 및 본인인증', desc: '[신규가입]과 [내국인]을 선택하고, 가지고 계신 인증 유형을 고른 뒤 [안면인증]을 누르세요.', imgs: ['step-03.webp'], tip: { text: '외국인과 미성년자는 셀프개통이 안 되고, 예약한 뒤 방문 개통으로 진행해요.', href: '/visit/', label: '방문 개통 안내' } },
	{ n: 4, title: '안면인증 시작', desc: '원하는 인증 방법을 선택해 진행하세요.', imgs: ['step-04.webp'], tip: { text: '안면인증 링크는 3분 동안 한 번만 열려요. 실패해도 3번까지 다시 할 수 있어요.', href: '/blog/self-activation-face-auth/', label: '안면인증이 안 될 때' } },
	{ n: 5, title: '신원확인 방법 선택', desc: '신분증 촬영, PASS, 모바일신분증 중 한 가지를 선택하세요.', imgs: ['step-05.webp'], tip: { text: '신분증 촬영은 주민등록증이나 운전면허증으로 해요. 임시신분증만 있다면 먼저 카카오톡으로 물어봐 주세요.', href: '/blog/self-activation-id-card/', label: '쓸 수 있는 신분증' } },
	{ n: 6, title: 'PASS 앱 본인확인', desc: 'PASS 앱이 있으면 [앱으로 이동] 버튼을 눌러서 인증하세요.', imgs: ['step-06.webp'] },
	{ n: 7, title: 'PASS 앱 인증 진행', desc: '앱이 열리지 않거나 신분증 촬영으로 인증할 때는 [브라우저에서 신원확인]을 누르세요.', imgs: ['step-07.webp'] },
	{ n: 8, title: '신분증 촬영 인증 시', desc: '깨끗한 바닥에 신분증을 놓고 가이드라인에 맞춰서 촬영하세요.', imgs: ['step-08.webp'], tip: { text: '실물 신분증을 지갑이나 케이스에서 꺼내서, 빛이 반사되지 않게 찍어 주세요. 이 화면은 임시신분증을 받지 않으니, 임시신분증만 있다면 먼저 카카오톡으로 물어봐 주세요.', href: '/blog/self-activation-id-card/', label: '신분증 촬영 요령' } },
	{ n: 9, title: '안면인증 진행', desc: '선글라스, 모자, 마스크 등을 벗고 얼굴이 잘 보이게 정면을 보고 촬영하세요.', imgs: ['step-09.webp'], tip: { text: '계속 안 되면 화면을 캡처해서 카카오톡으로 보내 주세요.', href: '/blog/self-activation-face-auth/', label: '촬영 요령 자세히' } },
	{ n: 10, title: '신원확인 완료', desc: '확인이 끝나면 [개통 절차 이어가기]를 누르세요.', imgs: ['step-10.webp'] },
	{ n: 11, title: '본인인증 수단 선택', desc: '인증 수단을 고르고 본인 정보를 입력한 뒤 [본인인증 하기]를 누르세요.', imgs: ['step-11.webp'], tip: { text: '간편인증은 카카오, 토스, 네이버, PASS, 국민, 신한 중 한 가지만 있으면 돼요.', href: '/visit/#auth', label: '인증 수단이 없을 때' } },
	{ n: 12, title: '간편인증 완료', desc: '휴대폰에서 인증 요청을 확인한 뒤 [인증확인]을 누르세요.', imgs: ['step-12.webp'] },
	{ n: 13, title: '가입 유형 선택', desc: '[신규가입], [내국인], [선불]을 선택하세요.', imgs: ['step-13.webp'], tip: { text: '번호이동은 10:00~19:50에만 접수되고, 일요일과 신정, 설, 추석 당일에는 쉬어요.', href: '/hours/', label: '지금 접수되는지 보기' } },
	{ n: 14, title: '유심 정보 입력', desc: '유심 보유 여부를 선택하고 유심 번호를 입력하세요. 유심 번호 입력 방법은 오른쪽 안내 카드를 참고하세요.', imgs: ['step-14.webp', 'sim-input-card.webp'], tip: { text: 'KT 바로유심은 숫자 19자리, LG 모두의 유심 원칩은 모델코드 5자리와 일련번호 8자리를 넣어요.', href: '/blog/usim-number-input/', label: '번호가 적힌 위치 보기' } },
	{ n: 15, title: '요금제 선택', desc: '사용량에 맞는 선불 요금제를 고르세요. 추천 요금제는 선불 396, 선불 459입니다.', imgs: ['step-15.webp'], tip: { text: '이름이 비슷한 요금제가 있어요. 고르기 전에 데이터 양을 꼭 확인해 주세요.', href: '/plans/', label: '요금제 비교' } },
	{ n: 16, title: '이용약관 동의', desc: '[전체 동의]를 누른 뒤 다음 단계로 이동하세요.', imgs: ['step-16.webp'] },
	{ n: 17, title: '가입자 정보 확인', desc: '자동으로 입력된 정보를 확인하고, 비어 있는 항목을 입력하세요.', imgs: ['step-17.webp'] },
	{ n: 18, title: '전화번호 선택', desc: '원하는 전화번호 뒤 4자리를 조회한 뒤 마음에 드는 번호를 예약하세요.', imgs: ['step-18.webp'], tip: { text: '원하는 번호가 안 나오면 다른 숫자로 조회해 보세요. 특별한 번호는 검색되지 않을 수 있어요.', href: '/blog/self-activation-number-choice/', label: '번호 고르는 법' } },
	{ n: 19, title: '셀프개통 신청', desc: '요금제와 유심 정보를 확인한 뒤 [셀프 개통 신청]을 누르세요.', imgs: ['step-19.webp'], tip: { text: `신청한 뒤 처리에 5~10분쯤 걸려요. 결과는 셀프개통 페이지 메뉴의 ${LOOKUP_MENU}에서 볼 수 있어요. 화면에는 "신청내역 조회"라고 적혀 있지만 메뉴 이름은 "${LOOKUP_NAME}"예요.`, href: '/blog/self-activation-check-result/', label: '개통 결과 확인하는 법' } },
	{ n: 20, title: '커넥트모바일 채널 추가', desc: '빠른 개통 문의와 이용 안내를 받으려면 카카오톡에서 "커넥트 모바일" 채널을 추가해 두세요.', imgs: ['step-20.webp'], tip: { text: '선불 요금제는 개통한 날 충전까지 끝내야 해요.', href: '/blog/prepaid-charge-guide/', label: '충전 방법' } },
];
