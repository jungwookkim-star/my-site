// 인증 문자만 받을 번호에 맞는 "기본1" 요금제 두 개예요(통신망마다 하나). (2026-12-29, 홈페이지 꾸미기 12차)
// 함께 쓰는 곳: 홈의 인증용 칸(src/components/AuthPlan.astro), 요금제 화면의 "인증용" 꼬리표(src/pages/plans.astro),
// 홈 첫 화면의 "인증용은 월 ○원부터예요. ›" 줄이 가는 곳(src/pages/index.astro).
// 요금제 자료(src/data/prepaidPlans.ts)에서 이름이 바뀌면 여기 두 이름만 고치면 됩니다.
// 이름을 자료에서 못 찾으면 그 통신망은 빠져요. 둘 다 못 찾으면 인증용 칸과 꼬리표가 빠지고, 첫 화면 줄은 요금제 화면(/plans/)으로 갑니다.
import { ktPrepaid, lgPrepaid, type PrepaidPlan } from '../data/prepaidPlans';
import { priceOf } from './planMeta';

export const AUTH_PLAN_NAMES = { KT: '선불 LTE 기본1', LG: 'L망 선불 기본1' } as const;
/** 요금제 화면에서 이름 옆에 붙이는 조용한 꼬리표 글자 */
export const AUTH_TAG = '인증용';

const find = (net: 'KT' | 'LG', list: PrepaidPlan[]) => {
	const plan = list.find((p) => p.name === AUTH_PLAN_NAMES[net]);
	return plan && priceOf(plan) > 0 ? [{ net, plan }] : [];
};

/** 자료에서 찾은 인증용 요금제. KT망, LG망 차례예요. */
export const authPlans: { net: 'KT' | 'LG'; plan: PrepaidPlan }[] = [...find('KT', ktPrepaid), ...find('LG', lgPrepaid)];

/** 요금제 이름 → 꼬리표 글자 (PlanCards 의 tags 로 넘겨요) */
export const authTags: Record<string, string> = Object.fromEntries(authPlans.map((a) => [a.plan.name, AUTH_TAG]));
