// 앤텔레콤 멤버십 앱 두 가지의 이름과 설치 주소예요. 주소는 앤텔레콤 공식 페이지(info.n-telecom.co.kr)의 QR에서 확인 (2026-11-11)
// 앱 설치 안내(src/components/AppInstall.astro)와 /guide/ 의 "오늘 할 일" 카드(src/components/AfterTodo.astro)가 함께 써요.
// 2026-12-29 에 AppInstall.astro 안에 있던 목록을 그대로 옮겼습니다(내용과 차례는 그대로라 앱 설치 안내 화면은 바뀌지 않아요).
// 차례는 앱 설치 안내에 카드가 놓이는 차례예요(L망이 먼저). 주소를 바꿀 때는 여기 한 곳만 고치면 됩니다.
export interface MembershipApp {
	/** L: LG망(LG 모두의 유심 원칩, 선불 eSIM)으로 개통한 손님, K: KT망(KT 바로유심)으로 개통한 손님 */
	key: 'L' | 'K';
	name: string;
	/** 앱 설치 안내 카드의 이름표 색 */
	color: 'l' | 'k';
	android: string;
	ios: string;
	/** 앤텔레콤 공식 앱 안내 쪽 */
	guide: string;
}

export const membershipApps: MembershipApp[] = [
	{
		key: 'L',
		name: 'L망 멤버십 앱',
		color: 'l',
		android: 'https://play.google.com/store/apps/details?id=nrcom.ntelecomlg.nrcmembershiplg',
		ios: 'https://apps.apple.com/kr/app/id1568423904',
		guide: 'https://info.n-telecom.co.kr/ntelecom-asp/products/App_L.asp',
	},
	{
		key: 'K',
		name: 'K망 멤버십 앱',
		color: 'k',
		android: 'https://play.google.com/store/apps/details?id=nrcom.ntelecom.nrcmembership',
		ios: 'https://apps.apple.com/kr/app/id1295585489',
		guide: 'https://info.n-telecom.co.kr/ntelecom-asp/products/App_K.asp',
	},
];
