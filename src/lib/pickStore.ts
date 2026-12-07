// 고른 요금제를 이 브라우저에만 기억합니다(2026-12-07, "이 요금제로 개통하기").
// 넣는 것은 요금제 이름과 통신망, 고른 때뿐이에요. 이름, 전화번호 같은 개인정보는 넣지 않습니다.
// 요금은 기억하지 않아요: 다시 열 때 요금제 화면(/plans/)의 지금 요금을 읽어서 보여 줍니다.
export interface Pick {
	/** 요금제 이름 */
	n: string;
	/** 통신망: KT 또는 LG */
	net: string;
	/** 고른 때 (Date.now) */
	at: number;
}

const KEY = 'cm_pick';
/** 이 날수가 지나면 잊습니다 (홈의 "이어서 보기"와 같은 14일) */
const DAYS = 14;

export function readPick(): Pick | null {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		if (v && typeof v.n === 'string' && v.n && (v.net === 'KT' || v.net === 'LG') && Date.now() - Number(v.at) < DAYS * 86400000) {
			return { n: v.n, net: v.net, at: Number(v.at) };
		}
	} catch {
		/* 저장소를 못 쓰면 기억만 생략합니다 */
	}
	return null;
}

export function savePick(n: string, net: string) {
	try {
		localStorage.setItem(KEY, JSON.stringify({ n, net, at: Date.now() }));
	} catch {
		/* 저장 못 해도 안내창은 그대로 열립니다 */
	}
}

export function clearPick() {
	try {
		localStorage.removeItem(KEY);
	} catch {
		/* 지울 것이 없으면 그대로 둡니다 */
	}
}

/** 고른 요금제를 다시 여는 주소: 요금제 화면에서 그 줄을 펼치고 안내창을 엽니다 */
export const pickUrl = (name: string) => `/plans/?p=${encodeURIComponent(name)}&pick=1`;
