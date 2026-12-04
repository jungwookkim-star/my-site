// 셀프개통 접수 시간 계산 (한국 시간 기준). /hours/ 쪽이 씁니다.
// 기준(앤텔레콤 안내): 신규가입 08:00~21:50, 번호이동 10:00~19:50.
// 번호이동은 일요일과 신정, 설, 추석 당일에 접수되지 않는 것으로 안내되어 있어요.
// 같은 시간을 쓰는 곳: components/HoursBadge.astro(홈), components/BaseHead.astro(data-phase),
// functions/blog-widgets/today.js(블로그 위젯). 시간이 바뀌면 네 곳을 같이 고쳐 주세요.
// 화면 없이도 돌아가게(시험 코드에서 node로 바로 부르게) 날짜 계산만 넣었습니다.
import { HOLIDAYS } from '../data/holidays.ts';

export type Kind = 'new' | 'port';
export type RestKind = 'sunday' | 'newyear' | 'seollal' | 'chuseok';
export type Phase = 'before' | 'open' | 'soon' | 'closed' | 'rest';

/** 접수 시간(분). 마감 시각 그 분까지는 접수 중으로 봅니다(HoursBadge, data-phase와 같은 기준). */
export const RULES = {
	new: { open: 8 * 60, close: 21 * 60 + 50 },
	port: { open: 10 * 60, close: 19 * 60 + 50 },
} as const;
/** 마감 1시간 전부터 "마감 임박" */
export const SOON = 60;
/** 셀프개통에 걸리는 시간(안내 기준 약 10분). 이보다 적게 남으면 마감을 넘길 수 있다고 알려 줍니다. */
export const TAKES = 10;
export const KIND_LABEL: Record<Kind, string> = { new: '신규가입', port: '번호이동' };
export const DOW = ['일', '월', '화', '수', '목', '금', '토'] as const;
const REST_LABEL: Record<RestKind, string> = { sunday: '일요일', newyear: '신정', seollal: '설날', chuseok: '추석' };

const pad2 = (n: number) => String(n).padStart(2, '0');

/** 분 → "08:00" */
export const fmtClock = (min: number) => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;
/** 분 → "4시간 8분", "45분", "2시간" */
export function fmtSpan(min: number) {
	const h = Math.floor(min / 60), m = min % 60;
	if (h === 0) return `${m}분`;
	return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

export interface KstNow { ymd: string; y: number; m: number; d: number; dow: number; minutes: number }

/** 어느 나라에서 열어도 한국 시간으로 계산합니다(한국은 서머타임이 없어 항상 UTC+9). */
export function kstNow(date: Date = new Date()): KstNow {
	const t = new Date(date.getTime() + 9 * 60 * 60 * 1000);
	const y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
	return { ymd: `${y}-${pad2(m)}-${pad2(d)}`, y, m, d, dow: t.getUTCDay(), minutes: t.getUTCHours() * 60 + t.getUTCMinutes() };
}

/** "2026-12-06T19:30" 같은 한국 시각 글자를 Date로. 모양이 다르면 null (확인용 ?at= 에 씁니다). */
export function parseKst(text: string | null | undefined): Date | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/.exec((text ?? '').trim());
	if (!m) return null;
	const [y, mo, d, h, mi] = m.slice(1).map(Number);
	if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
	const date = new Date(Date.UTC(y, mo - 1, d, h - 9, mi));
	return Number.isNaN(date.getTime()) ? null : date;
}

const utcOf = (ymd: string) => { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export function addDays(ymd: string, n: number) {
	const t = new Date(utcOf(ymd) + n * 86400000);
	return `${t.getUTCFullYear()}-${pad2(t.getUTCMonth() + 1)}-${pad2(t.getUTCDate())}`;
}
export const dowOf = (ymd: string) => new Date(utcOf(ymd)).getUTCDay();

/** 번호이동이 쉬는 날이면 그 종류. 명절 이름이 일요일보다 먼저입니다. */
export function restKind(ymd: string): RestKind | null {
	if (ymd.endsWith('-01-01')) return 'newyear';
	// holidays.ts 에는 설과 추석 당일만 있어요. 설은 1~2월, 추석은 9~10월이라 달로 나눕니다.
	if (HOLIDAYS.includes(ymd)) return Number(ymd.slice(5, 7)) <= 3 ? 'seollal' : 'chuseok';
	return dowOf(ymd) === 0 ? 'sunday' : null;
}
export const restLabel = (kind: RestKind) => REST_LABEL[kind];
/** 그날 접수를 받는지 (신규가입은 요일을 가리지 않는 것으로 안내되어 있어요) */
export const opensOn = (kind: Kind, ymd: string) => kind === 'new' || restKind(ymd) === null;

export interface NextOpen { ymd: string; dow: number; daysAhead: number; open: number }

/** 지금 접수 중이 아닐 때, 다음에 접수가 열리는 날과 시각 */
export function nextOpen(kind: Kind, now: KstNow): NextOpen | null {
	const open = RULES[kind].open;
	if (opensOn(kind, now.ymd) && now.minutes < open) return { ymd: now.ymd, dow: now.dow, daysAhead: 0, open };
	for (let i = 1; i <= 14; i++) {
		const ymd = addDays(now.ymd, i);
		if (opensOn(kind, ymd)) return { ymd, dow: dowOf(ymd), daysAhead: i, open };
	}
	return null;
}

export interface KindState {
	kind: Kind;
	phase: Phase;
	/** 오늘이 번호이동을 쉬는 날이면 그 종류 */
	rest: RestKind | null;
	open: number;
	close: number;
	/** 접수 중일 때 마감까지 남은 분 */
	left: number;
	/** 오늘 접수 전일 때 시작까지 남은 분 */
	wait: number;
	/** 접수 중이 아닐 때 다음 접수 */
	next: NextOpen | null;
}

export function stateOf(kind: Kind, now: KstNow): KindState {
	const { open, close } = RULES[kind];
	const rest = kind === 'port' ? restKind(now.ymd) : null;
	const base = { kind, rest, open, close, left: 0, wait: 0, next: null as NextOpen | null };
	if (rest) return { ...base, phase: 'rest', next: nextOpen(kind, now) };
	if (now.minutes < open) return { ...base, phase: 'before', wait: open - now.minutes, next: nextOpen(kind, now) };
	if (now.minutes <= close) {
		const left = close - now.minutes;
		return { ...base, phase: left <= SOON ? 'soon' : 'open', left };
	}
	return { ...base, phase: 'closed', next: nextOpen(kind, now) };
}

/** "오늘", "내일(토)", "모레(월)", "12월 9일(수)" */
export function dayLabel(n: NextOpen) {
	const w = `(${DOW[n.dow]})`;
	if (n.daysAhead === 0) return '오늘';
	if (n.daysAhead === 1) return `내일${w}`;
	if (n.daysAhead === 2) return `모레${w}`;
	const [, m, d] = n.ymd.split('-').map(Number);
	return `${m}월 ${d}일${w}`;
}

const nextText = (s: KindState) => (s.next ? `${dayLabel(s.next)} ${fmtClock(s.next.open)}부터` : '다음 접수 날부터');
/** "일요일에는", "신정(1월 1일)에는", "설날 당일에는" */
const restPhrase = (kind: RestKind) => (kind === 'sunday' ? '일요일에는' : kind === 'newyear' ? '신정(1월 1일)에는' : `${restLabel(kind)} 당일에는`);

/** 카드에 쓰는 말: 상태 이름(badge)과 한두 문장(line) */
export function describe(s: KindState): { badge: string; line: string } {
	const name = KIND_LABEL[s.kind];
	switch (s.phase) {
		case 'open':
			return { badge: '접수 중', line: `${fmtClock(s.close)}까지 접수돼요. 마감까지 ${fmtSpan(s.left)} 남았어요.` };
		case 'soon':
			if (s.left === 0) return { badge: '마감 임박', line: `${fmtClock(s.close)} 마감이에요. 지금 시작하면 마감을 넘길 수 있어요.` };
			return {
				badge: '마감 임박',
				line: `${fmtClock(s.close)}에 마감돼요. ${fmtSpan(s.left)} 남았어요.${s.left <= TAKES ? ' 셀프개통에 10분쯤 걸려서 지금 시작하면 마감을 넘길 수 있어요.' : ''}`,
			};
		case 'before':
			return { badge: '접수 전', line: `오늘 ${fmtClock(s.open)}부터 접수돼요. ${fmtSpan(s.wait)} 뒤에 열려요.` };
		case 'rest':
			return {
				badge: '오늘은 쉬는 날',
				line: `${restPhrase(s.rest!)} ${name}이 접수되지 않아요. ${nextText(s)} 접수돼요.`,
			};
		default:
			return { badge: '오늘 마감', line: `오늘 접수는 ${fmtClock(s.close)}에 끝났어요. ${nextText(s)} 다시 접수돼요.` };
	}
}

export type Tone = 'yes' | 'part' | 'soon' | 'no';
export interface Verdict { tone: Tone; title: string; sub: string }

const isOpen = (s: KindState) => s.phase === 'open' || s.phase === 'soon';

/** 쪽 맨 위 한 줄 답: "휴대폰 개통, 지금 되나요?" */
export function verdict(n: KindState, p: KindState): Verdict {
	if (!isOpen(n)) {
		// 신규가입이 닫힌 시간에는 번호이동도 닫혀 있어요(번호이동 시간이 신규가입 시간 안에 들어 있음).
		const portNext = p.next ? ` 번호이동은 ${dayLabel(p.next)} ${fmtClock(p.next.open)}부터예요.` : '';
		if (n.phase === 'before') return { tone: 'no', title: '아직 접수 전이에요', sub: `신규가입은 오늘 ${fmtClock(n.open)}부터 접수돼요.${portNext}` };
		return { tone: 'no', title: '오늘 접수는 끝났어요', sub: `신규가입은 ${n.next ? dayLabel(n.next) : '내일'} ${fmtClock(n.open)}부터 다시 접수돼요.${portNext}` };
	}
	if (n.phase === 'soon') {
		return { tone: 'soon', title: '신규가입이 곧 마감돼요', sub: `신규가입은 ${fmtClock(n.close)}까지예요.${n.left > 0 ? ` ${fmtSpan(n.left)} 남았어요.` : ''} 번호이동은 ${p.phase === 'rest' ? '오늘 쉬는 날이에요.' : '오늘 마감됐어요.'}` };
	}
	if (p.phase === 'soon') {
		return { tone: 'soon', title: '번호이동이 곧 마감돼요', sub: `번호이동은 ${fmtClock(p.close)}까지예요.${p.left > 0 ? ` ${fmtSpan(p.left)} 남았어요.` : ''} 신규가입은 ${fmtClock(n.close)}까지 접수돼요.` };
	}
	if (p.phase === 'open') return { tone: 'yes', title: '네, 지금 접수돼요', sub: `신규가입은 ${fmtClock(n.close)}까지, 번호이동은 ${fmtClock(p.close)}까지 접수돼요.` };
	const sub =
		p.phase === 'before' ? `번호이동은 오늘 ${fmtClock(p.open)}부터 접수돼요.`
		: p.phase === 'rest' ? `${restPhrase(p.rest!)} 번호이동이 접수되지 않아요. ${nextText(p)} 접수돼요.`
		: `번호이동은 오늘 ${fmtClock(p.close)}에 마감됐어요. ${nextText(p)} 다시 접수돼요.`;
	return { tone: 'part', title: '신규가입은 지금 접수돼요', sub };
}

export interface DayCell { ymd: string; m: number; d: number; dow: number; label: string; port: boolean; rest: RestKind | null }

/** 오늘부터 며칠 동안 번호이동이 되는 날인지 (신규가입은 요일을 가리지 않아 표에 따로 넣지 않습니다) */
export function daysAhead(now: KstNow, count = 7): DayCell[] {
	return Array.from({ length: count }, (_, i) => {
		const ymd = addDays(now.ymd, i);
		const [, m, d] = ymd.split('-').map(Number);
		const rest = restKind(ymd);
		return { ymd, m, d, dow: dowOf(ymd), label: i === 0 ? '오늘' : i === 1 ? '내일' : '', port: rest === null, rest };
	});
}

export interface RestDay { ymd: string; y: number; m: number; d: number; dow: number; kind: RestKind; name: string }

/** 다가오는 번호이동 쉬는 날(신정, 설, 추석 당일). 일요일은 매주라 뺍니다. */
export function upcomingRestDays(now: KstNow, count = 3): RestDay[] {
	const days = new Set<string>(HOLIDAYS);
	for (let y = now.y; y <= now.y + 2; y++) days.add(`${y}-01-01`);
	// 설과 추석은 holidays.ts 에 적힌 해까지만 보여 줍니다(적히지 않은 해의 신정만 덜렁 나오지 않게).
	const lastYear = Math.max(...HOLIDAYS.map((h) => Number(h.slice(0, 4))));
	return [...days]
		.filter((ymd) => ymd >= now.ymd && Number(ymd.slice(0, 4)) <= lastYear)
		.sort()
		.slice(0, count)
		.map((ymd) => {
			const [y, m, d] = ymd.split('-').map(Number);
			const kind = restKind(ymd)!;
			return { ymd, y, m, d, dow: dowOf(ymd), kind, name: restLabel(kind) };
		});
}
