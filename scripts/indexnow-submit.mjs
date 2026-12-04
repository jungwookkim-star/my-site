// 배포가 끝난 뒤 바뀐 주소를 네이버와 빙에 알립니다(IndexNow). (2026-12-04)
// GitHub Actions(.github/workflows/indexnow.yml)가 main 에 푸시될 때마다 실행해요. 손으로 돌려도 됩니다.
//
//   node scripts/indexnow-submit.mjs --wait <커밋>   그 커밋이 사이트에 올라올 때까지 기다렸다가, 그 빌드에서 바뀐 주소만 알림
//   node scripts/indexnow-submit.mjs --all           검색에 실릴 수 있는 모든 주소를 알림(손으로 다시 알릴 때)
//   node scripts/indexnow-submit.mjs --dry-run ...   보내지 않고 무엇을 보낼지만 보여 줌
//
// 바뀐 주소 목록은 사이트의 /page-state.json 에 있습니다(scripts/page-state.mjs 가 빌드 때 만듦).
// 키는 public/ 폴더의 <키>.txt 파일 이름이에요. 이 키는 비밀이 아니고, "이 사이트 주인이 보낸 알림"이라는 표시입니다.
// 보내는 것은 이 사이트의 주소 목록뿐입니다.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://connectmobile.kr';
const HOST = new URL(SITE).host;
const ENDPOINTS = [
	{ name: '네이버', url: 'https://searchadvisor.naver.com/indexnow' },
	{ name: 'IndexNow(빙 등)', url: 'https://api.indexnow.org/indexnow' },
];
const WAIT_MINUTES = 15; // 배포가 끝나기를 기다리는 시간
const POLL_MS = 20000;
const MAX_URLS = 10000; // 한 번에 보낼 수 있는 주소 수
const TRIES = 3; // 잠깐 막혔을 때(연결 실패, 429, 5xx) 다시 보내는 횟수
const RETRY_MS = Number(process.env.INDEXNOW_RETRY_MS) || 30000; // 다시 보내기 전에 기다리는 시간(시험할 때만 줄여 씁니다)

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const dryRun = flag('--dry-run');
const all = flag('--all');
const sha = valueOf('--wait');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// GitHub Actions 에서 돌 때는 결과 한 줄을 실행 화면의 Annotations 칸에 남깁니다.
// 자세한 기록(log)은 GitHub에 로그인해야 보이지만, 이 한 줄은 로그인 없이도 보여서 결과를 바로 확인할 수 있어요.
const note = (level, text) => {
	if (process.env.GITHUB_ACTIONS) console.log(`::${level} title=IndexNow::${String(text).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
};

// 거절한 답의 본문에서 이유만 짧게 꺼냅니다(예: UserForbiddedToAccessSite).
// 밖에서 온 글이라 글자 종류와 길이를 줄여서 기록에만 씁니다.
function reasonOf(text) {
	let s = String(text ?? '');
	try {
		const j = JSON.parse(s);
		s = String(j?.errorCode ?? j?.code ?? j?.message ?? j?.error ?? '');
	} catch {
		// JSON 이 아니면 앞부분만 씁니다.
	}
	return s.replace(/[^\p{L}\p{N} .,_-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

function findKey() {
	const dir = fileURLToPath(new URL('../public/', import.meta.url));
	for (const name of readdirSync(dir)) {
		const m = /^([0-9a-f]{32})\.txt$/.exec(name);
		if (m && readFileSync(`${dir}${name}`, 'utf8').trim() === m[1]) return m[1];
	}
	return null;
}

async function getState() {
	try {
		const res = await fetch(`${SITE}/page-state.json?t=${Date.now()}`, { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(15000) });
		if (!res.ok) return null;
		const state = await res.json();
		return state && typeof state.pages === 'object' ? state : null;
	} catch {
		return null;
	}
}

async function waitFor(commit) {
	const until = Date.now() + WAIT_MINUTES * 60000;
	for (;;) {
		const state = await getState();
		if (state?.commit === commit) return state;
		if (Date.now() > until) return null;
		console.log(`아직 이 커밋이 사이트에 올라오지 않았어요(지금 올라가 있는 것: ${state?.commit?.slice(0, 7) ?? '없음'}). 20초 뒤에 다시 봅니다.`);
		await sleep(POLL_MS);
	}
}

async function main() {
	if (!all && !sha) {
		console.error('쓰는 법: node scripts/indexnow-submit.mjs --wait <커밋> 또는 --all (보내지 않고 보려면 --dry-run)');
		return 2;
	}
	const key = findKey();
	if (!key) {
		console.error('public 폴더에서 IndexNow 키 파일(32자리.txt)을 찾지 못했어요.');
		return 1;
	}

	const state = sha ? await waitFor(sha) : await getState();
	if (!state) {
		// 배포가 오래 걸리거나 더 새 커밋이 먼저 올라간 경우예요. 사이트맵과 RSS로도 알려지니 실패로 치지 않습니다.
		const msg = sha ? `${WAIT_MINUTES}분을 기다렸지만 이 커밋(${sha.slice(0, 7)})이 사이트에 올라오지 않았어요. 이번에는 알리지 않고 끝냅니다.` : '사이트의 page-state.json 을 읽지 못했어요. 이번에는 알리지 않고 끝냅니다.';
		console.log(msg);
		note('warning', msg);
		return 0;
	}

	const paths = all ? Object.keys(state.pages) : Array.isArray(state.changed) ? state.changed : [];
	const urlList = paths.filter((p) => typeof p === 'string' && p.startsWith('/')).map((p) => SITE + p).slice(0, MAX_URLS);
	if (urlList.length === 0) {
		console.log('바뀐 쪽이 없어서 알릴 주소가 없어요.');
		note('notice', '바뀐 쪽이 없어서 알릴 주소가 없어요.');
		return 0;
	}
	console.log(`알릴 주소 ${urlList.length}개 (${all ? '모든 주소' : `커밋 ${String(state.commit).slice(0, 7)} 에서 바뀐 주소`})`);
	for (const u of urlList.slice(0, 30)) console.log(`  ${u}`);
	if (urlList.length > 30) console.log(`  그리고 ${urlList.length - 30}개 더`);
	if (dryRun) {
		console.log('--dry-run 이라 보내지 않았어요.');
		return 0;
	}

	// 검색 엔진이 키 파일을 열어 보고 주인을 확인하니, 보내기 전에 키 파일이 사이트에 있는지 먼저 봅니다.
	const keyLocation = `${SITE}/${key}.txt`;
	const live = await fetch(keyLocation, { signal: AbortSignal.timeout(15000) }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
	if (live.trim() !== key) {
		console.error(`키 파일이 사이트에 없어요: ${keyLocation}`);
		note('error', `키 파일이 사이트에 없어서 알리지 못했어요: ${keyLocation}`);
		return 1;
	}

	const body = JSON.stringify({ host: HOST, key, keyLocation, urlList });
	let got = 0; // 받았다는 답(200, 202)
	let wrong = 0; // 보낸 내용이 잘못됐다는 답(400, 422)
	let keyNo = 0; // 키를 확인하지 못했다는 답(403)
	const results = [];
	for (const ep of ENDPOINTS) {
		// 200 = 받음, 202 = 받았고 키를 확인하는 중.
		// 400, 422 = 보낸 내용이 잘못된 것이라 고쳐야 합니다(실패로 칩니다).
		// 403 = 그 검색 엔진이 키를 확인하지 못했다는 답. 키 파일은 바로 위에서 사이트에 있는 것을 확인했으니,
		//       그쪽 확인이 아직 안 끝났거나 그쪽에서 실패한 것입니다. 다른 곳이 받았으면 주의로만 남기고,
		//       받은 곳이 하나도 없으면 실패로 칩니다. (2026-12-04 네이버 200, IndexNow 403 이 나온 뒤에 나눴어요.)
		// 그 밖(연결 실패, 429, 5xx)은 잠깐 막힌 것일 수 있어서 조금 기다렸다가 다시 보냅니다.
		for (let i = 1; i <= TRIES; i++) {
			let status = 0;
			let why = '';
			let said = ''; // 거절했을 때 그쪽이 적어 준 이유
			try {
				const res = await fetch(ep.url, {
					method: 'POST',
					headers: { 'content-type': 'application/json; charset=utf-8' },
					body,
					signal: AbortSignal.timeout(30000),
				});
				status = res.status;
				if (status >= 400) said = reasonOf(await res.text().catch(() => ''));
			} catch (err) {
				why = `연결하지 못했어요, ${err?.name ?? err}`;
			}
			const ok = status === 200 || status === 202;
			const fix = status === 400 || status === 422;
			const noKey = status === 403;
			if (ok || fix || noKey) {
				const tail = !ok && said ? ` (${said})` : '';
				console.log(`${ep.name}: ${status} ${ok ? '(받았어요)' : fix ? '(보낸 내용을 확인해야 해요)' : '(이 검색 엔진이 키를 확인하지 못했어요)'}${tail}`);
				results.push(`${ep.name} ${status} ${ok ? '받음' : fix ? '확인 필요' : '키 확인 안 됨'}${tail}`);
				if (ok) got++;
				if (fix) wrong++;
				if (noKey) keyNo++;
				break;
			}
			if (i < TRIES) {
				console.log(`${ep.name}: ${status || why} (${i}번째). ${Math.round(RETRY_MS / 1000)}초 뒤에 다시 보냅니다.`);
				await sleep(RETRY_MS);
			} else {
				// 사이트맵과 RSS로도 알려지니 실패로 치지 않습니다. 꼭 다시 알리려면 Actions 화면에서 이 작업을 손으로 실행하면 됩니다.
				console.log(`${ep.name}: ${status || why}. 이번에는 받지 못했어요. 다시 알리려면 GitHub Actions 화면에서 이 작업을 손으로 실행해 주세요.`);
				results.push(`${ep.name} ${status || '연결 실패'} 못 받음`);
			}
		}
	}
	// 실패로 치는 때: 보낸 내용이 잘못됐다는 답이 있거나, 키를 확인하지 못했다는 답만 있고 받은 곳이 하나도 없을 때.
	const bad = wrong > 0 || (keyNo > 0 && got === 0);
	const allOk = got === ENDPOINTS.length;
	note(bad ? 'error' : allOk ? 'notice' : 'warning', `주소 ${urlList.length}개를 보냈어요. ${results.join(', ')} (200과 202는 받았다는 뜻)`);
	return bad ? 1 : 0;
}

process.exitCode = await main();
