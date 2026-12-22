// 링크 공유 미리보기(OG) 이미지를 페이지별로 만듭니다. 결과: public/og/<키>.jpg (1200x630)
//   실행:  node ops/build-og-images.mts            (전부 다시 만들기)
//          node ops/build-og-images.mts --missing  (아직 그림이 없는 페이지만 만들기, 2026-11-23 추가)
//          node ops/build-og-images.mts --report   (그림은 만들지 않고, 제목 글자를 줄이거나 자른 페이지만 보기)
//          node ops/build-og-images.mts --import-art "<폴더>"  (ChatGPT 주제 그림 r_<주제>.png를 ops/og-art/<주제>.jpg로 줄여 넣기)
// 한글 글꼴이 있는 이 컴퓨터에서 미리 만들어 둡니다. (배포 서버에는 한글 글꼴이 없어 빌드 때 만들면 글자가 깨질 수 있음)
//
// 2026-11-26 새 틀(사용자 "사진 챗지피티한테 만들게해서 좀 더 세련되게 다시 만들어보자", 견본에서 "토끼가 들어간 그림" 선택):
// 오른쪽은 ChatGPT가 글자 없이 그린 토끼 주제 그림(ops/og-art/<주제>.jpg), 왼쪽은 분류, 제목, 작은 제목, 상호를 코드로 얹습니다.
// 그림에 글자를 맡기지 않는 것은 AI가 한글을 틀리게 쓸 수 있어서입니다(2026-11-23 결정). "AI 생성" 같은 표시는 넣지 않습니다.
// 주제 그림은 바탕화면 블로그꾸미기\카톡미리보기_GPT\만든_도구\og_art.py(ChatGPT 구독)로 그립니다. 새 주제가 필요하면 거기 일감을 더하고
// --import-art로 넣은 뒤 아래 TOPICS와 주제 표에 이름을 더합니다.
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { REGIONS } from '../src/data/regions.ts';
import { VISIT_AREAS } from '../src/data/visitAreas.ts';
import { categoryOf } from '../src/data/blogCategories.ts';
import { ogKey } from '../src/lib/ogKey.ts';

const OUT = 'public/og';
const ART_DIR = 'ops/og-art';
mkdirSync(OUT, { recursive: true });
const W = 1200, H = 630;
const FONT = "Malgun Gothic, 'Apple SD Gothic Neo', Arial, sans-serif";
const NAVY = '#0e2150', BLUE = '#1356d6', MUTED = '#5a6f92';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOPICS = ['home', 'guide', 'trouble', 'sim', 'plans', 'data', 'calc', 'charge', 'app', 'visit', 'card', 'foreign', 'port', 'second', 'faq', 'trust', 'news', 'cs'] as const;
type Topic = (typeof TOPICS)[number];

// --import-art "<폴더>": ChatGPT 원본(1254px PNG)을 760px JPEG로 줄여 저장소에 넣습니다.
const importAt = process.argv.indexOf('--import-art');
if (importAt > 0) {
	const src = process.argv[importAt + 1];
	mkdirSync(ART_DIR, { recursive: true });
	let k = 0;
	for (const t of TOPICS) {
		const f = `${src}/r_${t}.png`;
		if (!existsSync(f)) { console.log('없음:', f); continue; }
		await sharp(f).resize(760, 760).jpeg({ quality: 92, mozjpeg: true }).toFile(`${ART_DIR}/${t}.jpg`);
		k++;
	}
	console.log(`넣음: ${k}장 → ${ART_DIR}/`);
	process.exit(0);
}

// 글자 폭 추정(한글·한자는 1em, 영문·숫자·기호는 0.58em)으로 줄바꿈합니다.
// 2026-11-23: 일본어 가나와 「。、」 같은 문장 부호(U+3000~U+30FF)도 1em으로 셉니다.
const wide = (c: string) => /[ᄀ-ᇿ㄰-㆏가-힯一-鿿＀-￯　-ヿ]/.test(c);
const textW = (s: string, size: number) => [...s].reduce((a, c) => a + (wide(c) ? size * 1.0 : c === ' ' ? size * 0.32 : size * 0.58), 0);

// 줄바꿈 후보: 공백, '·' 뒤, ':' 뒤, 숫자 속이 아닌 ',' 뒤, '|'(직접 지정한 줄바꿈)
interface Tok { t: string; sp: boolean; hard?: boolean }
function tokenize(text: string): Tok[] {
	const toks: Tok[] = [];
	let cur = '';
	let sp = false;
	const flush = (nextSp: boolean, hard = false) => {
		if (cur) toks.push({ t: cur, sp, hard });
		else if (hard && toks.length) toks[toks.length - 1].hard = true; // 일본어, 중국어처럼 앞 글자가 이미 떨어져 나간 경우
		cur = '';
		sp = nextSp;
	};
	const chars = [...text];
	for (let i = 0; i < chars.length; i++) {
		const ch = chars[i];
		if (ch === ' ') flush(true);
		else if (ch === '|') flush(false, true);
		else {
			cur += ch;
			// 2026-11-26: 숫자 속 쉼표(12,100원)에서는 끊지 않는다. 끊으면 "12, 100원"처럼 빈칸이 생겼다.
			const inNumber = ch === ',' && /\d/.test(chars[i - 1] ?? '') && /\d/.test(chars[i + 1] ?? '');
			if (ch === '·' || ch === ':' || (ch === ',' && !inNumber)) flush(ch === ',' || ch === ':');
			// 2026-11-26: 일본어, 중국어는 띄어쓰기가 없어서 글자마다 줄을 바꿀 수 있게 한다(한글은 띄어쓰기에서만).
			else if (CJK.test(ch)) flush(false);
		}
	}
	flush(false);
	// 2026-11-26: 앞뒤가 띄어진 가운뎃점(" · ")과 닫는 문장 부호(。、，」 등)는 앞 낱말에 붙인다. 줄이 그 부호로 시작하지 않게.
	const out: Tok[] = [];
	for (const tk of toks) {
		const prev = out[out.length - 1];
		if (prev && (tk.t === '·' || CLOSE.test(tk.t))) { prev.t += (tk.sp ? ' ' : '') + tk.t; prev.hard = prev.hard || tk.hard; } else out.push(tk);
	}
	return out;
}
const CJK = /[　-ヿ一-鿿＀-￯]/;
const CLOSE = /^[。、，．）」』！？：；]$/;
const lineText = (ts: Tok[]) => ts.map((x, i) => (i && x.sp ? ' ' : '') + x.t).join('');
function wrapTokens(ts: Tok[], size: number, maxW: number): Tok[][] {
	const lines: Tok[][] = [];
	let cur: Tok[] = [];
	for (const tk of ts) {
		const test = [...cur, tk];
		if (cur.length && textW(lineText(test), size) > maxW) { lines.push(cur); cur = [tk]; } else cur = test;
		if (tk.hard) { lines.push(cur); cur = []; }
	}
	if (cur.length) lines.push(cur);
	return lines;
}
// 같은 줄 수 안에서 가장 긴 줄이 최소가 되도록 다시 나눕니다. (끝 줄에 한두 글자만 남는 것을 방지)
function balance(ts: Tok[], size: number, k: number): Tok[][] {
	const n = ts.length;
	if (k <= 1 || n <= k) return wrapTokens(ts, size, 1e9);
	const w = (i: number, j: number) => textW(lineText(ts.slice(i, j)), size);
	const INF = 1e18;
	const dp: number[][] = Array.from({ length: k + 1 }, () => Array(n + 1).fill(INF));
	const from: number[][] = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
	dp[0][0] = 0;
	for (let l = 1; l <= k; l++)
		for (let j = l; j <= n; j++)
			for (let i = l - 1; i < j; i++) {
				const v = Math.max(dp[l - 1][i], w(i, j));
				if (v < dp[l][j]) { dp[l][j] = v; from[l][j] = i; }
			}
	const out: Tok[][] = [];
	let j = n;
	for (let l = k; l >= 1; l--) { const i = from[l][j]; out.unshift(ts.slice(i, j)); j = i; }
	return out;
}
function layout(text: string, maxW: number, maxLines: number, sizes: number[]): { size: number; lines: string[]; cut: boolean } {
	const ts = tokenize(text);
	const hasHard = ts.some((x) => x.hard);
	// '|'로 줄을 정해 둔 글은 그 줄이 더 갈라지지 않는 가장 큰 글자를 먼저 찾는다(2026-11-26)
	if (hasHard) {
		const segs = ts.slice(0, -1).filter((x) => x.hard).length + 1;
		for (const size of sizes) {
			const g = wrapTokens(ts, size, maxW);
			if (g.length === segs && g.length <= maxLines && g.every((l) => textW(lineText(l), size) <= maxW + 1)) return { size, lines: g.map(lineText), cut: false };
		}
	}
	for (const size of sizes) {
		const g = wrapTokens(ts, size, maxW);
		if (g.length <= maxLines) {
			const lines = hasHard || g.length === 1 ? g : balance(ts, size, g.length);
			if (lines.every((l) => textW(lineText(l), size) <= maxW + 1)) return { size, lines: lines.map(lineText), cut: false };
		}
	}
	const size = sizes[sizes.length - 1];
	const all = wrapTokens(ts, size, maxW);
	const lines = all.slice(0, maxLines).map(lineText);
	if (all.length > maxLines) lines[lines.length - 1] = lines[lines.length - 1].replace(/.{0,2}$/, '…');
	return { size, lines, cut: true };
}

type Lang = 'en' | 'ja' | 'zh' | 'vi';
interface Card { key: string; topic: Topic; title: string; sub?: string; chip?: string; lang?: Lang }
// 글자가 빠지지 않게 언어마다 그 언어 글꼴을 먼저 씁니다. (한 목록에 섞으면 베트남어 성조가 떨어질 수 있음)
const LANG_FONT: Partial<Record<Lang, string>> = {
	ja: "'Yu Gothic', Meiryo, 'MS Gothic', sans-serif",
	zh: "'Microsoft YaHei', SimHei, sans-serif",
	vi: "'Segoe UI', Arial, sans-serif",
};
const cards: Card[] = [];
const add = (path: string, topic: Topic, title: string, sub?: string, chip?: string, lang?: Lang) => cards.push({ key: ogKey(path), topic, title, sub, chip, lang });

// 고정 페이지
add('/', 'home', '선불폰, 알뜰폰 개통|한 번에 끝내세요', '약정 없는 요금제, 약 10분 셀프개통', 'KT망, LG망 알뜰폰 개통센터');
add('/plans/', 'plans', '선불·알뜰 요금제 한눈에 보기', 'KT망 · LG망 요금표와 제휴 혜택', '요금제');
add('/saving/', 'calc', '알뜰폰으로 바꾸면 얼마나 아낄까?', '지금 통신비를 넣고 바로 계산해 보세요', '요금 절약 계산기');
add('/faq/', 'faq', '자주 묻는 질문', '개통 · 충전 · 해지 · 번호이동 · 미납', 'FAQ');
add('/guide/', 'guide', '개통 과정 안내', '유심 준비부터 셀프개통 10단계까지', '개통 가이드');
add('/about/', 'trust', '커넥트모바일 선후불 개통센터', '앤텔레콤 사전승낙 판매점 · 상담 오전 9시~오후 10시', '센터 소개');
add('/region/', 'visit', '전국 지역별 개통 안내', '시·도별 유심 준비와 방문 개통 사업장', '지역별 안내');
add('/blog/', 'home', '개통 · 요금제 이야기', '알뜰폰·선불폰 개통에 도움이 되는 글', '블로그');
add('/glossary/', 'faq', '알뜰폰·선불폰 용어 설명', '처음 보는 말도 쉽게', '용어 설명');
add('/terms/', 'trust', '이용·환불·해지 안내', '선불 요금 충전, 해지와 환불 기준', '이용 안내');
add('/privacy/', 'trust', '개인정보·방문 통계 안내', '수집 항목과 이용 목적', '개인정보 안내');
add('/en/', 'foreign', 'Prepaid phone plans in Korea', 'For foreign residents|No-contract plans, in-person activation', 'Connect Mobile', 'en');
// 2026-12-04 추가: 영어 쪽을 네 장으로 나눔 (준비물, 예약 방법, 요금, 자주 묻는 질문)
add('/en/what-to-bring/', 'foreign', 'What to bring|for a prepaid SIM', 'ID, SIM fee, first top-up|and your phone', 'Connect Mobile', 'en');
add('/en/how-to-reserve/', 'foreign', 'How to reserve|your activation', 'Reservation required|One KakaoTalk message', 'Connect Mobile', 'en');
add('/en/plans/', 'foreign', 'Prepaid plans|and prices in Korea', 'KT and LG networks|No-contract plans', 'Connect Mobile', 'en');
add('/en/faq/', 'foreign', 'Prepaid phone FAQ|for foreign residents', 'eSIM, top-ups, changing plans|and cancelling', 'Connect Mobile', 'en');
// 2026-11-23 추가: 외국어 페이지는 src/data/foreignLang.ts 의 제목과 설명 문장을 그대로 씁니다.
// 2026-11-26: 작은 제목은 문장이 끝나는 곳에서 줄을 바꾸도록 '|'만 더했습니다(글자는 그대로).
// 2026-12-22: ja, zh, vi 작은 제목은 페이지 문장을 줄이고 '이 사이트의 요금제'로 범위를 좁힌 말로 바꿨습니다(foreignLang.ts 문장과 똑같지 않음).
add('/ja/', 'foreign', '韓国在住の外国人向け|プリペイドSIM', 'このサイトのプランは縛りも解約金もなし。|事前予約が必要です。', 'Connect Mobile', 'ja');
add('/zh/', 'foreign', '在韩国办理|预付费手机卡（外国人）', '本网站列出的套餐无合约、无解约金，|提供KT和LG网络套餐，需提前预约。', 'Connect Mobile', 'zh');
add('/vi/', 'foreign', 'SIM điện thoại trả trước cho người nước ngoài tại Hàn Quốc', 'Các gói trên trang này không có hợp đồng.|Cần đặt lịch trước.', 'Connect Mobile', 'vi');
// 2026-11-23 추가: 카톡으로 자주 보내는 페이지
add('/card/', 'card', '대신 챙겨 줄 분께|보내는 개통 카드', '부모님, 자녀, 외국인 가족 폰의 준비물과 순서', '개통 준비 카드');
add('/visit/', 'visit', '셀프개통이 안 될 때|방문 개통 안내', '외국인, 미성년자, 간편인증이 없을 때는 예약하고 방문해요', '방문 개통');
add('/status/', 'guide', '개통 진행 상황', '진행 단계를 한눈에 확인하세요', '진행 상황');
add('/overage/', 'calc', '선불폰 초과 요금 계산기', '내 사용량이면 추가 요금이 나올까요?', '계산기');
add('/second-number/', 'second', '세컨드 번호 만들기', '폰 하나에 번호 두 개, 업무용과 인증용 두 번째 번호', '두 번째 번호');
// 2026-12-03 추가: 개통 전 O, X 퀴즈
add('/quiz/', 'faq', '개통 전 1분|O, X 퀴즈', '번호이동 마감, 신분증, 유심 번호, 충전까지 5문제', '개통 퀴즈');
add('/hours/', 'guide', '휴대폰 개통 시간|지금 되나요?', '신규가입 8시~21시 50분|번호이동 10시~19시 50분', '개통 시간');
// 2026-12-04 추가: 개통 전에 내 명의 확인하기 (엠세이퍼 가입제한)
add('/msafer/', 'trouble', '엠세이퍼 가입제한|개통 전에 푸세요', '푸는 곳과 시간 9시~22시|내 명의 휴대폰 조회까지', '개통 전 확인');
// 2026-12-07 추가: 쓰고 있는 손님을 위한 충전과 잔액 조회
add('/charge/', 'charge', '선불폰 충전과|잔액 조회', '멤버십 앱으로 충전하고 잔액 보기|가상계좌 입금 단위까지', '쓰고 있는 분께');

// 지역 페이지
for (const r of REGIONS) add(`/region/${r.slug}/`, 'visit', `${r.name} 선불폰 개통`, `${r.full} · 전국 비대면 셀프개통`, '지역별 안내');
add('/region/seoul/gasan/', 'visit', '가산 선불폰 개통', '서울 금천구 가산동 · 방문 개통은 사전 예약', '지역별 안내');
// 2026-11-23 추가: 네이버 예약을 받는 동네 페이지(플레이스의 홈페이지 칸이 이곳으로 연결됨)
for (const a of VISIT_AREAS) add(`/region/${a.region}/${a.slug}/`, 'visit', `${a.name} 선불폰 개통`, '셀프개통과 네이버 예약 방문 개통', '지역별 안내');

// 블로그 글의 주제 그림. 표에 없는 새 글은 분류(blogCategories)로 고르고, news-로 시작하면 소식 그림.
const BLOG_TOPIC: Record<string, Topic> = {
	'first-post': 'home',
	'activation-guide': 'guide', 'self-activation-10min': 'guide', 'self-activation-id-card': 'guide', 'self-activation-number-choice': 'guide',
	'usim-number-input': 'guide', 'prepaid-checklist-before-signup': 'guide', 'after-activation-checklist': 'guide',
	'self-activation-troubleshooting': 'trouble', 'self-activation-time-over': 'trouble', 'self-activation-already-has-line': 'trouble',
	'self-activation-check-result': 'trouble', 'self-activation-face-auth': 'trouble',
	'esim-vs-usim': 'sim', 'usim-delivery': 'sim', 'after-buying-unlocked-phone': 'sim',
	'lg-prepaid-lineup': 'plans', 'kt-prepaid-lineup': 'plans',
	'heavy-data-plans': 'data', 'alddeul-extra-data': 'data', 'speed-limit-explained': 'data', 'basic-provide-limits': 'data',
	'prepaid-overage-fee': 'calc', 'prepaid-daily-fee': 'calc',
	'prepaid-charge-guide': 'charge', 'prepaid-virtual-account-charge': 'charge',
	'ntelecom-app-activation': 'app', 'membership-app-guide': 'app', 'after-activation-account': 'app',
	'visit-activation-reservation': 'visit', 'minor-prepaid-activation': 'visit',
	'senior-welfare-plans': 'card',
	'foreigner-minor-activation': 'foreign', 'foreigner-prepaid-activation': 'foreign', 'prepaid-international-call': 'foreign',
	'number-portability': 'port', 'mvno-to-mvno-portability': 'port',
	'second-number-guide': 'second', 'work-number-separate': 'second', 'second-phone-prepaid': 'second',
	'what-is-mvno': 'faq', 'what-is-prepaid-phone': 'faq', 'prepaid-not-for-you': 'faq', 'unpaid-overdue-activation': 'faq',
	'prepaid-cancel-pause': 'trust',
	'ntelecom-customer-center': 'cs',
};
const CATEGORY_TOPIC: Record<string, Topic> = { '개통 방법': 'guide', '요금제 비교·추천': 'plans', '충전·이용·해지': 'charge', '번호이동·가입 조건': 'port', '알뜰폰 기초': 'faq' };

// 블로그 글
const parse = (raw: string, k: string) => raw.match(new RegExp(`^${k}:\\s*['"]?(.+?)['"]?\\s*$`, 'm'))?.[1];
for (const f of readdirSync('src/content/blog').filter((x) => x.endsWith('.md'))) {
	const raw = readFileSync(`src/content/blog/${f}`, 'utf8').replace(/\r\n/g, '\n');
	const fm = raw.split('---')[1] ?? '';
	const id = f.replace(/\.md$/, '');
	const title = parse(fm, 'title') ?? id;
	const category = categoryOf(id, parse(fm, 'category'));
	const topic = BLOG_TOPIC[id] ?? (id.startsWith('news-') ? 'news' : CATEGORY_TOPIC[category] ?? 'faq');
	add(`/blog/${id}/`, topic, title, '커넥트모바일 개통 가이드', category);
}

// ---------- 그리기 ----------
// 오른쪽 그림 자리. 그림 왼쪽 18%쯤은 빈 바탕이라 글자(최대 폭 MAX_W)가 그 위까지 와도 토끼와 소품을 가리지 않습니다.
const ART = { size: 580, left: 664, top: 25 };
const TEXT_X = 72;
const MAX_W = 640;
const TITLE_SIZES = [68, 62, 56, 50, 46];
const ONLY_MISSING = process.argv.includes('--missing');
const REPORT = process.argv.includes('--report');

// 제목에 ": " 또는 "? "가 있으면 앞은 큰 제목, 뒤는 파란 작은 제목으로 나눕니다.
// 앞이 너무 짧으면("공지: …") 나누지 않습니다.
function splitTitle(c: Card): { title: string; sub?: string } {
	const m = c.title.match(/^(.+?)(: |\? )(.+)$/);
	if (!m || m[1].replace(/\s/g, '').length < 5) return { title: c.title, sub: c.sub };
	return { title: m[1] + (m[2] === '? ' ? '?' : ''), sub: m[3] };
}
function fit(c: Card, maxW: number) {
	const { title, sub } = splitTitle(c);
	const t = layout(title, maxW, 3, TITLE_SIZES);
	// 작은 제목은 글자를 조금 줄여서라도 한 줄에 넣고, 안 되면 두 줄
	let s = sub ? layout(sub, maxW, 1, [32, 30, 28]) : null;
	if (sub && s?.cut) s = layout(sub, maxW, 2, [30, 28, 26]);
	return { t, s, twoTone: title.includes('|') };
}

// 그림 가장자리 색(바탕)을 재서 미리보기 바탕을 그 색에 맞춥니다.
async function edgeColor(file: string) {
	const { data, info } = await sharp(file).resize(64, 64, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
	let r = 0, g = 0, b = 0, n = 0;
	for (let y = 0; y < 64; y++)
		for (let x = 0; x < 64; x++) {
			if (x > 3 && x < 60 && y > 3 && y < 60) continue;
			const i = (y * 64 + x) * info.channels;
			r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
		}
	const hx = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
	return `#${hx(r)}${hx(g)}${hx(b)}`;
}
// 그림 바탕과 미리보기 바탕이 같은 색이라 가장자리만 조금 지웁니다(0.85).
async function artLayer(file: string) {
	const s = ART.size;
	const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><defs>
<radialGradient id="m" cx="0.5" cy="0.5" r="0.5"><stop offset="0.85" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="${s}" height="${s}" fill="url(#m)"/></svg>`);
	const art = await sharp(file).resize(s, s).png().toBuffer();
	const soft = await sharp(art).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
	return sharp(soft).extract({ left: 0, top: 0, width: W - ART.left, height: s }).png().toBuffer();
}
// 그림에서 소품이 시작되는 왼쪽 끝(바탕색과 다른 첫 세로줄). 글자가 그 앞에서 멈추게 제목 폭을 정합니다.
// (두 휴대폰 그림처럼 소품이 왼쪽 끝까지 있는 그림도 있어서, 2026-11-26)
async function contentLeft(file: string, edge: string) {
	const s = ART.size;
	const { data, info } = await sharp(file).resize(s, s).raw().toBuffer({ resolveWithObject: true });
	const [er, eg, eb] = [1, 3, 5].map((i) => parseInt(edge.slice(i, i + 2), 16));
	for (let x = 0; x < s; x++)
		for (let y = 0; y < s; y++) {
			const i = (y * s + x) * info.channels;
			if (Math.abs(data[i] - er) + Math.abs(data[i + 1] - eg) + Math.abs(data[i + 2] - eb) > 60) return x;
		}
	return s;
}
const artCache = new Map<Topic, { layer: Buffer; edge: string; maxW: number }>();
async function topicArt(t: Topic) {
	if (!artCache.has(t)) {
		const file = `${ART_DIR}/${t}.jpg`;
		if (!existsSync(file)) throw new Error(`주제 그림이 없어요: ${file} (--import-art로 넣어 주세요)`);
		const edge = await edgeColor(file);
		const maxW = Math.min(MAX_W, ART.left + (await contentLeft(file, edge)) - TEXT_X - 28);
		artCache.set(t, { layer: await artLayer(file), edge, maxW });
	}
	return artCache.get(t)!;
}

const mark = await sharp('public/brand/mark.png').resize(56, 56).toBuffer();
let n = 0;
for (const c of cards) {
	if (ONLY_MISSING && existsSync(`${OUT}/${c.key}.jpg`)) continue;
	const art = await topicArt(c.topic);
	const { t, s, twoTone } = fit(c, art.maxW);
	if (REPORT) {
		if (t.cut || t.size < 56 || s?.cut) console.log(`${c.key}: 제목 ${t.size}px ${t.lines.length}줄${t.cut ? ' (잘림)' : ''}${s ? `, 작은 제목 ${s.size}px ${s.lines.length}줄${s.cut ? ' (잘림)' : ''}` : ''} (폭 ${art.maxW})`);
		continue;
	}
	const F = (c.lang && LANG_FONT[c.lang]) || FONT;
	const lh = t.size * 1.24, slh = s ? s.size * 1.34 : 0;
	const block = t.lines.length * lh + (s ? 22 + s.lines.length * slh : 0);
	const top = 132 + Math.max(0, (372 - block) / 2); // 분류 칸 아래와 상호 위 사이의 가운데
	const chipW = Math.round(textW(c.chip ?? '', 24) + 44);
	const titleSvg = t.lines
		.map((l, i) => `<text x="${TEXT_X}" y="${Math.round(top + t.size * 0.86 + i * lh)}" font-family="${F}" font-size="${t.size}" font-weight="800" fill="${twoTone && i > 0 ? BLUE : NAVY}" letter-spacing="-1">${esc(l)}</text>`)
		.join('');
	const subY0 = top + t.lines.length * lh + 22;
	const subSvg = s
		? s.lines.map((l, i) => `<text x="${TEXT_X}" y="${Math.round(subY0 + s.size * 0.9 + i * slh)}" font-family="${F}" font-size="${s.size}" font-weight="700" fill="${BLUE}">${esc(l)}</text>`).join('')
		: '';
	const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.75"/><stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.7"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="${art.edge}"/><rect width="${W}" height="${H}" fill="url(#hl)"/>
<circle cx="${ART.left + ART.size / 2}" cy="${H / 2}" r="330" fill="url(#glow)"/></svg>`;
	const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
${c.chip ? `<rect x="${TEXT_X}" y="60" width="${chipW}" height="46" rx="23" fill="${NAVY}"/><text x="${TEXT_X + chipW / 2}" y="91" text-anchor="middle" font-family="${F}" font-size="24" font-weight="800" fill="#ffffff">${esc(c.chip)}</text>` : ''}
${titleSvg}${subSvg}
<text x="${TEXT_X + 70}" y="${H - 60}" font-family="${FONT}" font-size="30" font-weight="800" fill="${NAVY}">커넥트모바일</text>
<text x="${TEXT_X + 70}" y="${H - 33}" font-family="${FONT}" font-size="19" font-weight="700" fill="${MUTED}">connectmobile.kr</text></svg>`;
	await sharp(Buffer.from(bg))
		.composite([
			{ input: art.layer, left: ART.left, top: ART.top },
			{ input: Buffer.from(text), left: 0, top: 0 },
			{ input: mark, left: TEXT_X, top: H - 104 },
		])
		.jpeg({ quality: 88, mozjpeg: true })
		.toFile(`${OUT}/${c.key}.jpg`);
	n++;
}
if (!REPORT) console.log(`만듦: ${n}장 → ${OUT}/ (1200x630 JPEG)`);
