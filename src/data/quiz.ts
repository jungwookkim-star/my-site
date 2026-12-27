// 30초 개통 퀴즈(/quiz/)의 문제와 설명입니다. (2026-12-03 만듦)
// 사실은 모두 사이트에 이미 있는 확인된 내용에서만 가져왔습니다. 문제마다 근거를 주석으로 적어 두었습니다.
// 문제를 바꾸거나 더할 때도 faqs.ts, guideSteps.ts, 블로그 글처럼 확인된 곳에 있는 내용만 쓰고, QUIZ_CHECKED 날짜를 바꿔 주세요.
// 문제 수가 바뀌면 홈(index.astro) 개통 절차 칸의 퀴즈 줄 "5문제" 글자도 함께 바꿔 주세요.

export const QUIZ_CHECKED = '2026-12-27';

export interface QuizItem {
	/** GA에 남는 짧은 이름 */
	id: string;
	/** 문제 (O, X로 답하는 문장) */
	q: string;
	answer: 'o' | 'x';
	/** 답을 고른 뒤 보여 주는 설명 */
	why: string;
	/** 더 읽을 글 */
	more: { t: string; href: string };
}

export const QUIZ: QuizItem[] = [
	{
		// 근거: faqs.ts "외국인이나 미성년자도 개통할 수 있나요?"
		id: 'foreign-minor',
		q: '외국인이나 미성년자도 셀프개통으로 할 수 있어요.',
		answer: 'x',
		why: '외국인과 미성년자는 셀프개통이 안 되고, 예약한 뒤 사업장에 방문해서 개통해요. 서류를 직접 확인해야 하기 때문이에요.',
		more: { t: '외국인, 미성년자 개통 안내', href: '/blog/foreigner-minor-activation/' },
	},
	{
		// 근거: 블로그 self-activation-id-card (촬영은 주민등록증과 운전면허증, 임시신분증은 받은 날부터 30일 안이면 개통 가능, 2026-12-27 바로잡음)
		id: 'temp-id-30',
		q: '임시신분증만 있어도 받은 날부터 30일 안이면 개통할 수 있어요.',
		answer: 'o',
		why: '임시신분증도 받은 날부터 30일 안이면 개통할 수 있어요. 다만 셀프개통의 신분증 촬영 화면은 임시신분증을 받지 않으니, 시작하기 전에 카카오톡으로 먼저 물어봐 주세요.',
		more: { t: '셀프개통 신분증 안내', href: '/blog/self-activation-id-card/' },
	},
	{
		// 근거: faqs.ts "유심번호와 모델코드는 어디서 확인해 입력하나요?"
		id: 'sim-number',
		q: '개통할 때 넣는 유심 번호는 유심 카드나 포장에 적혀 있어요.',
		answer: 'o',
		why: '유심 카드나 포장에 인쇄된 번호를 넣어요. 카드에서 유심을 뜯기 전에 번호 부분을 사진으로 찍어 두면 편해요.',
		more: { t: '유심 번호 입력 방법', href: '/blog/usim-number-input/' },
	},
	{
		// 근거: faqs.ts "번호이동과 신규가입은 몇 시까지 접수되나요?"
		id: 'port-hours',
		q: '번호이동은 퇴근하고 밤 9시에 해도 접수돼요.',
		answer: 'x',
		why: '번호이동은 오전 10시부터 저녁 7시 50분까지 접수하고, 일요일과 신정, 설, 추석 당일에는 접수하지 않아요. 신규가입은 아침 8시부터 밤 9시 50분까지예요.',
		more: { t: '접수 시간 안내', href: '/blog/self-activation-time-over/' },
	},
	{
		// 근거: faqs.ts "개통 당일에 요금을 충전해야 하나요?"
		id: 'charge-day',
		q: '선불 요금제는 개통한 날 충전해야 해요.',
		answer: 'o',
		why: '선불은 개통한 날 충전이 필요해요. 충전하지 않으면 다음 날 번호가 정지되거나 해지될 수 있어요.',
		more: { t: '선불폰 충전 방법', href: '/blog/prepaid-charge-guide/' },
	},
];

// 5문제를 다 맞힌 분께 드리는 혜택입니다.
// 앤텔레콤에 "판매점이 자체 사은품 이벤트를 해도 되는지" 확인한 뒤에 채우세요. null이면 혜택 칸이 아예 나오지 않습니다(지금).
// 혜택은 "커넥트모바일에서 개통한 분만, 한 회선에 한 번"처럼 개통과 묶어 두세요. 점수는 손님 폰 안에서 계산해서 고칠 수 있기 때문입니다.
export interface QuizBenefit {
	/** 혜택 이름 (예: 유심 핀과 토끼 스티커) */
	title: string;
	/** 받는 방법 한 줄 */
	how: string;
	/** 카톡 상담에서 말할 코드 */
	code: string;
	/** 끝나는 날 'YYYY-MM-DD' */
	until: string;
	/** 조건 */
	terms: string[];
}

export const QUIZ_BENEFIT: QuizBenefit | null = null;
