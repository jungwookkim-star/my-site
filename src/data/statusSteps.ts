// 개통 진행 상황 안내(/status/)와 링크 만들기(/status-link/)가 함께 쓰는 단계 목록입니다.
// 시간과 금액은 사이트 다른 곳과 같은 기준(신규 08:00~21:50, 번호이동 10:00~19:50, 유심비 8,800원, 방문 유심비 1만원)입니다.
import { LOOKUP_MENU } from '../consts';
import { afterTodo } from './afterTodo';
// link 는 "지금 해야 할 일" 칸의 링크, more 는 그 아래 둘째 링크예요(2026-12-29 에 더함. 있을 때만 보여요).
export type StatusStep = { title: string; desc: string; todo: string[]; link?: { t: string; href: string }; more?: { t: string; href: string } };
export type StatusKind = 'self' | 'visit';

export const KIND_LABEL: Record<StatusKind, string> = { self: '셀프개통(비대면)', visit: '방문 개통(대면)' };

export const STEPS: Record<StatusKind, StatusStep[]> = {
	self: [
		{
			title: '상담 접수',
			desc: '문의가 접수됐어요. 요금제와 개통 방법을 함께 정하는 단계예요.',
			todo: ['안내받은 요금제와 통신망(KT망 또는 LG망)을 확인해 주세요.', '간편인증 수단 1가지와 신분증을 준비해 주세요.'],
		},
		{
			title: '유심 준비',
			desc: '개통에 쓸 유심을 준비하는 단계예요.',
			todo: ['유심은 퀵 배송(배송비 무료)으로 받거나 편의점에서 살 수 있어요. 유심비는 8,800원이에요.', '내 지역도 퀵 배송이 되는지 궁금하면 문의 주세요. 바로 알려 드려요.', '유심을 받으면 유심번호는 숫자만 정확히 입력해야 해요.'],
			link: { t: '유심번호 입력 방법', href: '/blog/usim-number-input/' },
		},
		{
			title: '개통 접수',
			desc: '준비가 끝났다면 셀프개통을 접수하는 단계예요.',
			todo: ['접수 시간: 신규가입 08:00~21:50, 번호이동 10:00~19:50 (번호이동은 일요일 접수 불가).', '앤텔레콤 공식 접수 화면에서 진행하고, 접수 중 막히면 바로 문의해 주세요.'],
			link: { t: '셀프개통 단계별 화면 보기', href: '/guide/' },
		},
		{
			title: '개통 처리 중',
			desc: '접수가 끝나고 개통이 처리되는 중이에요.',
			todo: [`보통 5~10분 안팎이에요. 결과는 셀프개통 페이지 메뉴의 ${LOOKUP_MENU}에서 볼 수 있어요. 휴대폰에서는 안내 창이 뜨면 먼저 닫고, 오른쪽 위 가로줄 세 개(☰) 버튼을 누른 뒤 메뉴를 아래로 내리세요.`, '오래 걸리거나 오류가 나오면 접수번호와 화면을 캡처해서 문의해 주세요.'],
			link: { t: '개통이 안 될 때 확인할 것', href: '/blog/self-activation-troubleshooting/' },
		},
		{
			title: '개통 완료와 충전',
			desc: '개통이 끝났어요. 선불 요금제라면 오늘 충전까지 해 주세요.',
			todo: ['선불 요금제는 개통한 날 충전해야 해요. 충전하지 않으면 다음 날 번호가 정지되거나 해지될 수 있어요.', '충전과 잔액 조회는 앤텔레콤 멤버십 앱에서 할 수 있어요.'],
			// 첫 링크는 /guide/ 의 "오늘 할 일" 체크 카드(#today-todo, src/components/AfterTodo.astro)예요. 예전 링크(충전 방법 총정리)는 둘째 링크로 남겼어요. (2026-12-29)
			link: { t: `개통한 날 할 일 ${afterTodo.length}가지 보기`, href: '/guide/#today-todo' },
			more: { t: '충전 방법 총정리', href: '/blog/prepaid-charge-guide/' },
		},
	],
	visit: [
		{
			title: '상담 접수',
			desc: '문의가 접수됐어요. 외국인과 미성년자는 대면 개통으로 진행해요.',
			todo: ['방문할 수 있는 지역과 날짜, 시간을 알려 주세요.', '개통할 요금제를 정해 주세요.'],
			link: { t: '외국인, 미성년자 개통 안내', href: '/blog/foreigner-minor-activation/' },
		},
		{
			title: '방문 예약 확정',
			desc: '방문할 사업장과 날짜, 시간을 확정하는 단계예요.',
			todo: ['방문 전에 반드시 예약이 필요해요.', '예약이 확정되면 사업장 안내를 받으실 수 있어요. 일정이 바뀌면 미리 알려 주세요.'],
			link: { t: '방문 개통 예약 방법', href: '/blog/visit-activation-reservation/' },
		},
		{
			title: '방문 개통',
			desc: '사업장을 방문해서 개통하는 단계예요.',
			todo: ['준비물: 신분증, 유심비 1만원, 요금 충전비, 사용할 휴대폰.', '미성년자는 법정대리인 서류가 필요하니 예약할 때 먼저 확인해 주세요.'],
		},
		{
			title: '개통 완료와 충전',
			desc: '개통이 끝났어요. 선불 요금제라면 개통한 날 충전이 필요해요.',
			todo: ['충전과 잔액 조회는 앤텔레콤 멤버십 앱에서 할 수 있어요.', '개통 후 궁금한 점은 카톡이나 전화로 문의해 주세요.'],
			link: { t: '충전 방법 총정리', href: '/blog/prepaid-charge-guide/' },
		},
	],
};
