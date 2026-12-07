// 요금제 한 개에서 숫자와 짧은 글자를 뽑는 도우미입니다(2026-12-07).
// 요금제 목록의 정렬과 조건 버튼(/plans/), 요금제 찾기(planItems)가 같은 기준을 씁니다.
// 새 사실을 만들지 않고, 요금제 자료(src/data)의 글자를 그대로 읽어 계산만 합니다.
import type { PrepaidPlan } from '../data/prepaidPlans';

/** 요금제 목록(한 줄씩) 모양에 쓰는 한 줄. group 은 묶음 열쇠(망이나 제휴처), label 은 줄에 보이는 망 이름, featured 는 추천 요금제 */
export interface PlanRow {
	plan: PrepaidPlan;
	group: string;
	label: string;
	featured?: boolean;
}

/** 한 달 요금(원) */
export const priceOf = (p: PrepaidPlan) => Number(p.price.replace(/[^0-9]/g, ''));

/** 한 달 데이터량(GB) 추정: 기본 제공량 + 하루 제공량 x 30. "매일 5GB"처럼 하루 제공량만 있으면 기본 제공량은 0으로 봅니다(두 번 세지 않게). */
export const gbOf = (p: PrepaidPlan) => {
	const daily = p.data.match(/일\s*([\d.]+)\s*GB/);
	const rest = daily ? p.data.replace(daily[0], '') : p.data;
	const gb = rest.match(/([\d.]+)\s*GB/);
	const mb = rest.match(/([\d.]+)\s*MB/);
	const base = gb ? Number(gb[1]) : mb ? Number(mb[1]) / 1000 : 0;
	return base + (daily ? Number(daily[1]) * 30 : 0);
};

/** 목록 한 줄에 쓰는 짧은 데이터 글자: 다 쓴 뒤 속도(Mbps, Kbps) 부분은 빼고 제공량만 */
export const dataShort = (p: PrepaidPlan) =>
	p.data
		.split('+')
		.map((s) => s.trim())
		.filter((s) => s && !/[MK]bps/i.test(s))
		.join(' + ') || p.data;

/** 목록 한 줄에 쓰는 짧은 통화 글자: "기본제공", "망내 기본제공", "50분" */
export const voiceShort = (p: PrepaidPlan) =>
	/^망내/.test(p.voice) ? '망내 기본제공' : p.voice.includes('기본제공') ? '기본제공' : (p.voice.match(/^\d+분/)?.[0] ?? p.voice);

/** 통화가 통신사 구분 없이 기본제공인지 (망내만 기본제공인 요금제는 빼요) */
export const voiceFree = (p: PrepaidPlan) => voiceShort(p) === '기본제공';
