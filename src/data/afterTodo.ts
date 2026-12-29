// 이 내용은 글 src/content/blog/prepaid-activation-day-todo.md("선불폰 개통 후 당일에 꼭 할 일")와 같아야 해요. 한쪽을 고치면 다른 쪽도 같이 고쳐요.
//
// /guide/ 의 "개통을 마쳤다면" 칸 맨 위에 있는 체크 카드 "오늘 할 일"(src/components/AfterTodo.astro)이 이 파일의 글을 읽어요. (2026-12-29, 홈페이지 꾸미기 12차)
// 여기 있는 사실은 모두 그 글에 있는 것이에요. 글에 없는 사실, 숫자, 조건은 여기에 새로 적지 않아요.
// (글의 "한눈에 보기" 표는 다섯 줄이고, 6번은 글 뒤쪽의 "다음 충전 예정일을 적어 두세요" 대목이에요. 6번 설명의 "아래 충전 알림"은 글에 있는 말이 아니라 카드 바로 밑의 충전 알림 상자(ChargeReminder)를 가리켜요.)
// 일부러 쓰지 않은 것: 가상계좌로 얼마를 보내는지, 잔액이 어떻게 빠지는지. (확인된 뒤에 글과 함께 넣어요)
// 충전 문장은 사이트 표준 문장 그대로예요: "개통한 날 충전해야 해요. 충전하지 않으면 다음 날 번호가 정지되거나 해지될 수 있어요."
// 개통 결과를 보는 단추의 글과 주소는 src/consts.ts 의 LOOKUP_NAME, LOOKUP_URL 을 써요(/guide/ 의 "신청한 뒤에는 결과를 확인하세요" 상자의 단추와 같은 글).
import { LOOKUP_NAME, LOOKUP_URL } from '../consts';

export interface AfterTodoLink {
	t: string;
	href: string;
	/** 우리 사이트 밖으로 나가는 주소 (다른 바깥 링크처럼 target="_blank" 로 엽니다) */
	out?: boolean;
}

export interface AfterTodoItem {
	/** 체크한 줄을 이 휴대폰에 기억하는 번호예요(localStorage "after-todo"). 방문 통계(after_todo 의 n)에도 이 번호가 가요.
	    한 번 정한 번호는 바꾸지 않고, 줄을 더할 때는 안 쓴 새 번호를 줍니다. 화면에 보이는 차례 숫자는 이 배열의 차례예요. */
	n: number;
	title: string;
	desc: string;
	/** 단추는 한 줄에 많아야 하나 */
	btn?: AfterTodoLink;
	/** 단추 옆의 작은 링크 */
	link?: AfterTodoLink;
	/** 이 줄에서 통신망을 고르면 그 망의 멤버십 앱 설치 링크를 보여 줍니다 (아래 afterTodoNets) */
	apps?: boolean;
}

export const afterTodo: AfterTodoItem[] = [
	{
		n: 1,
		title: '개통됐는지 확인해요',
		desc: '셀프개통은 처리에 약 5~10분이 걸려요. 접수번호는 문의할 때 필요하니 적어 두세요.',
		btn: { t: `${LOOKUP_NAME}하러 가기`, href: LOOKUP_URL, out: true },
		link: { t: '내 개통 노트에 적기', href: '/my-note/' },
	},
	{
		n: 2,
		title: '유심을 끼우고 전원을 다시 켜요',
		desc: '쓰던 유심은 개통이 끝난 것을 확인한 뒤에 빼세요. eSIM으로 개통했다면 휴대폰에서 eSIM을 활성화하세요.',
	},
	{
		n: 3,
		title: '내 망에 맞는 멤버십 앱을 설치해요',
		desc: '앱을 열고 처음 한 번 휴대폰 번호 인증을 하면 돼요.',
		apps: true,
	},
	{
		n: 4,
		title: '오늘 충전해요',
		desc: '개통한 날 충전해야 해요. 충전하지 않으면 다음 날 번호가 정지되거나 해지될 수 있어요.',
		btn: { t: '충전 방법 보기', href: '/charge/' },
	},
	{
		n: 5,
		title: '통화, 문자, 데이터를 한 번씩 써 봐요',
		desc: '데이터가 안 되면 먼저 휴대폰을 껐다 켜 보세요.',
	},
	{
		n: 6,
		title: '다음 충전 예정일을 적어 둬요',
		desc: '아래 충전 알림을 캘린더에 넣거나 내 개통 노트에 적어 두세요.',
	},
];

/** 카드 제목과 그 아래 작은 글 */
export const afterTodoHead = {
	title: `선불폰 신청을 마쳤다면, 오늘 할 일 ${afterTodo.length}가지`,
	// 카드 바로 위 설명 줄(guide.astro 의 "선불 요금제는 개통한 날 충전까지 끝내야 해요.")과 같은 말이 겹치지 않게, 여기에는 쓰는 법만 적어요.
	sub: '한 것은 눌러서 표시해 두세요. 이 휴대폰에만 기억해요.',
};

/** 통신망을 고르는 단추 둘 (apps 가 있는 줄에 나와요).
    net 은 요금제 안내창의 기억(src/lib/pickStore.ts)과 같은 값이고, app 은 src/data/membershipApps.ts 의 key 예요.
    글의 "KT망(KT 바로유심)은 K망 멤버십 앱, LG망(LG 모두의 유심 원칩, 선불 eSIM)은 L망 멤버십 앱"과 같은 짝이에요. */
export const afterTodoNets: { net: 'KT' | 'LG'; app: 'K' | 'L'; t: string }[] = [
	{ net: 'KT', app: 'K', t: 'KT 바로유심으로 개통했어요' },
	{ net: 'LG', app: 'L', t: 'LG 유심이나 eSIM으로 개통했어요' },
];

/** 고른 망의 앱 설치 링크 글. 앱 설치 안내(AppInstall.astro)의 단추와 같은 말이에요. */
export const afterTodoStores: { k: 'android' | 'ios'; t: string }[] = [
	{ k: 'android', t: '안드로이드' },
	{ k: 'ios', t: '아이폰' },
];

/** 통신망을 아직 고르지 않았을 때 보이는 링크 */
export const afterTodoAppsLink: AfterTodoLink = { t: '앱 설치 칸 보기', href: '/charge/#apps' };

/** 카드 맨 아래: 글로 가는 링크 */
export const afterTodoMore: AfterTodoLink = { t: '글로 자세히 보기 ›', href: '/blog/prepaid-activation-day-todo/' };

/** 카드 맨 아래: 몇 가지 했는지. done 자리에 '{n}' 을 넣으면 화면의 스크립트가 숫자만 바꿔 쓰는 틀이 돼요(AfterTodo.astro 의 data-tpl). */
export const todoProgress = (done: number | string, total: number) => `${total}가지 중 ${done}가지 했어요`;
