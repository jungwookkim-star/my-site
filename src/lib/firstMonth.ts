// 선불 요금제의 "첫 달에 드는 돈"을 셈할 때 쓰는 값입니다. (2026-12-29, 홈페이지 꾸미기 12차)
// PlanCards 의 첫 달 영수증과 홈의 인증용 칸(AuthPlan)이 같은 숫자를 쓰도록, PlanCards.astro 안에 있던 값을 이리로 옮겼어요. 값은 그대로예요.
// 사실 근거: 셀프개통 유심 8,800원(편의점, 퀵 배송은 배송비 무료), 방문 개통 유심비 1만원(글 foreigner-minor-activation),
// 선불 eSIM은 LG망만, eSIM 비용 2,750원(글 esim-vs-usim).
// /guide/ 의 "유심이 아직 없다면" 칸(SimGet)도 이 값을 써요.
// 값이 바뀌면 여기를 고쳐요. 문장 속에 글자로 적은 곳(PlanCards 영수증의 설명 문장, PickSheet, MyPath, faqs.ts, 블로그 글 등)은 따로 고쳐야 해요.

/** 셀프개통 유심비: 편의점에서 사거나 퀵 배송으로 받는 유심 */
export const SIM_FEE = 8800;
/** 방문 개통 유심비: 지점에서 준비하는 유심 */
export const VISIT_SIM_FEE = 10000;
/** eSIM 비용: 선불 eSIM은 LG망만 돼요 */
export const ESIM_FEE = 2750;

/** 12100 → "12,100원" */
export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
