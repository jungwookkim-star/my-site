// 쪽마다 "내용이 마지막으로 바뀐 때"를 기억해 두는 Astro 통합입니다. (2026-12-04)
//
// 왜 만들었나요
//   네이버와 구글에 실린 쪽이 적어서(101쪽 중 네이버 24쪽쯤), 검색 로봇이 새 글과 고친 글을 빨리 알아보게 하려고요.
//   1) 사이트맵에 쪽마다 고친 때(lastmod)를 넣습니다.
//   2) 배포할 때 바뀐 주소만 골라 네이버와 빙에 알립니다(scripts/indexnow-submit.mjs 가 이 파일이 만든 목록을 읽어요).
//
// 어떻게 하나요
//   빌드가 끝나면 쪽마다 본문 글자와 안쪽 링크로 지문(hash)을 만들고,
//   지금 사이트에 올라가 있는 /page-state.json(지난 빌드의 지문)과 견줍니다.
//   지문이 달라진 쪽만 "바뀐 쪽"이고, 그때가 고친 때가 됩니다. 디자인(CSS)만 바뀐 쪽은 바뀐 쪽으로 치지 않아요.
//   저장소에 따로 저장하는 파일은 없습니다. 상태는 배포된 사이트의 /page-state.json 한 곳에만 있어요.
//
// 지문에서 빼는 것
//   네이버 블로그 새 글 목록처럼 빌드할 때마다 달라지는 칸은 템플릿에서
//   <!--state:skip--> ... <!--/state:skip--> 로 감싸 두면 지문에서 빠집니다(하루 네 번 다시 빌드해도 "바뀜"으로 안 잡힘).
//
// 이 통합은 astro.config.mjs 에서 sitemap() 보다 앞에 둬야 합니다(사이트맵이 여기서 만든 날짜를 받아 갑니다).
// 빌드 중에는 사이트의 /page-state.json 을 읽기만 하고, 밖으로 무엇도 보내지 않습니다.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const STATE_FILE = 'page-state.json';
/** 사이트맵에 넣지 않는 주소 (astro.config.mjs 의 sitemap filter 도 이 목록을 씁니다) */
export const EXCLUDE = ['/links/', '/status/', '/status-link/', '/my-note/', '/offline/'];

const SKIP_BLOCK = /<!--state:skip-->[\s\S]*?<!--\/state:skip-->/g;

/** 쪽 HTML에서 지문에 넣을 글자만 뽑습니다: 제목, 설명, 본문 글자, 안쪽 링크와 그림 주소 */
export function contentOf(html) {
	const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').trim();
	const descTag = (html.match(/<meta\b[^>]*>/gi) ?? []).find((t) => /\bname="description"/i.test(t)) ?? '';
	const desc = (/\bcontent="([^"]*)"/i.exec(descTag)?.[1] ?? '').trim();
	let body = (/<main\b[\s\S]*<\/main>/i.exec(html) ?? /<body\b[\s\S]*<\/body>/i.exec(html) ?? [html])[0];
	body = body
		.replace(SKIP_BLOCK, ' ')
		.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ')
		.replace(/<!--[\s\S]*?-->/g, ' ');
	// 안쪽 주소만 봅니다. /_astro/ 아래는 빌드가 이름을 붙이는 파일이라 빼요.
	const links = [...body.matchAll(/\s(?:href|src)="([^"]+)"/g)]
		.map((m) => m[1])
		.filter((u) => u.startsWith('/') && !u.startsWith('//') && !u.startsWith('/_astro/'));
	const text = body.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
	return [title, desc, text, links.join(' ')].join('\n');
}

export const hashOf = (html) => createHash('sha256').update(contentOf(html)).digest('hex').slice(0, 16);
export const isNoindex = (html) => (html.match(/<meta\b[^>]*>/gi) ?? []).some((t) => /\bname="robots"/i.test(t) && /noindex/i.test(t));

/** 블로그 글의 처음 날짜(고친 날이 있으면 고친 날). 처음 한 번, 지난 상태가 없을 때만 씁니다. */
function blogDates(root) {
	const dir = join(root, 'src', 'content', 'blog');
	const out = {};
	if (!existsSync(dir)) return out;
	for (const name of readdirSync(dir)) {
		if (!/\.mdx?$/.test(name)) continue;
		// 몇몇 글 파일은 맨 앞에 BOM(보이지 않는 글자)이 있어서 먼저 떼어 냅니다.
		const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, name), 'utf8').replace(/^\uFEFF/, ''))?.[1] ?? '';
		const pick = (key) => new RegExp(`^${key}:\\s*['"]?(.+?)['"]?\\s*$`, 'm').exec(head)?.[1];
		const when = new Date(pick('updatedDate') ?? pick('pubDate') ?? '');
		if (!Number.isNaN(when.getTime())) out[`/blog/${name.replace(/\.mdx?$/, '').toLowerCase()}/`] = when.toISOString();
	}
	return out;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 지난 빌드의 상태. { state } = 읽음, { first: true } = 아직 없음(처음), { unknown: true } = 못 읽음 */
async function loadPrev(site, logger) {
	// 시험용: PAGE_STATE_PREV=none 이면 처음인 것처럼, 파일 경로면 그 파일을 지난 상태로 씁니다.
	const local = process.env.PAGE_STATE_PREV;
	if (local) {
		if (local === 'none') return { first: true };
		try { return { state: JSON.parse(readFileSync(local, 'utf8')) }; } catch { return { unknown: true }; }
	}
	const url = `${site}/${STATE_FILE}?t=${Date.now()}`;
	for (let i = 0; i < 3; i++) {
		try {
			const res = await fetch(url, { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(8000) });
			if (res.status === 404) return { first: true };
			if (res.ok) {
				const state = await res.json().catch(() => null);
				return state && typeof state.pages === 'object' ? { state } : { unknown: true };
			}
		} catch { /* 아래에서 다시 해 봅니다 */ }
		await sleep(1500);
	}
	logger.warn('지난 쪽 상태를 읽지 못했어요. 이번 빌드는 바뀐 쪽을 알리지 않습니다.');
	return { unknown: true };
}

/** @type {{ pages: Record<string, { h: string, m: string | null }>, hidden: Set<string> } | null} */
let current = null;

/** 사이트맵 항목에 고친 때를 넣고, 검색에서 빼 달라고 한 쪽(noindex)은 사이트맵에서도 뺍니다. 절대 예외를 던지지 않아요. */
export function stampSitemapItem(item) {
	try {
		if (!current) return item;
		const path = new URL(item.url).pathname;
		if (current.hidden.has(path)) return undefined;
		const when = current.pages[path]?.m;
		if (when) item.lastmod = when;
		return item;
	} catch {
		return item;
	}
}

/** 이 빌드의 커밋. 배포 뒤에 scripts/indexnow-submit.mjs 가 "내가 기다리는 커밋이 올라왔나" 볼 때 씁니다. */
function commitOf(root) {
	const fromEnv = process.env.CF_PAGES_COMMIT_SHA || process.env.WORKERS_CI_COMMIT_SHA;
	if (fromEnv) return fromEnv;
	// Cloudflare 빌드인데 커밋 값이 비어 있을 때만 git 에게 물어봅니다. 내 PC에서 빌드하면 'local' 이에요.
	if (process.env.CF_PAGES || process.env.WORKERS_CI) {
		try {
			const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
			if (/^[0-9a-f]{40}$/.test(sha)) return sha;
		} catch { /* git 이 없으면 'local' 로 둡니다 */ }
	}
	return 'local';
}

export async function buildState({ dist, pages, site, root, logger }) {
	const now = new Date().toISOString();
	const commit = commitOf(root);
	const prev = await loadPrev(site, logger);
	const firstDates = blogDates(root);
	/** @type {Record<string, { h: string, m: string | null }>} */
	const out = {};
	const hidden = new Set();
	let changed = [];

	for (const { pathname } of pages) {
		const path = `/${pathname.replace(/^\/+/, '')}`;
		if (path.startsWith('/404') || EXCLUDE.some((x) => path.includes(x))) continue;
		const file = join(dist, pathname, 'index.html');
		if (!existsSync(file)) continue;
		const html = readFileSync(file, 'utf8');
		if (isNoindex(html)) { hidden.add(path); continue; }
		const h = hashOf(html);
		const old = prev.state?.pages?.[path];
		if (old && old.h === h) { out[path] = { h, m: old.m ?? null }; continue; }
		// 여기부터는 새 쪽이거나 내용이 바뀐 쪽입니다.
		if (prev.state) { out[path] = { h, m: now }; changed.push(path); continue; }
		// 지난 상태가 없을 때: 언제 고쳤는지 모르니 블로그 글만 글 날짜를 넣고, 나머지는 날짜를 비워 둡니다(지어내지 않음).
		out[path] = { h, m: firstDates[path] ?? null };
		if (prev.first) changed.push(path);
	}

	// 하루 네 번의 재빌드는 같은 커밋을 다시 빌드합니다. 그때 "바뀐 쪽" 목록이 지워지지 않게 이어 붙입니다.
	if (prev.state && commit !== 'local' && prev.state.commit === commit && Array.isArray(prev.state.changed)) {
		changed = [...new Set([...prev.state.changed.filter((p) => out[p]), ...changed])];
	}
	changed.sort();

	const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
	writeFileSync(join(dist, STATE_FILE), JSON.stringify({ v: 1, commit, builtAt: now, pages: sorted, changed }));
	current = { pages: out, hidden };
	const how = prev.state ? '지난 빌드와 견줌' : prev.first ? '처음(지난 상태 없음)' : '지난 상태를 못 읽음';
	logger.info(`쪽 ${Object.keys(out).length}개, 바뀐 쪽 ${changed.length}개, 사이트맵에서 뺀 쪽 ${hidden.size}개 (${how})`);
	return { pages: out, changed, hidden };
}

export default function pageState() {
	let site = 'https://connectmobile.kr';
	let root = process.cwd();
	return {
		name: 'page-state',
		hooks: {
			'astro:config:done': ({ config }) => {
				if (config.site) site = String(config.site).replace(/\/+$/, '');
				root = fileURLToPath(config.root);
			},
			'astro:build:done': async ({ dir, pages, logger }) => {
				try {
					await buildState({ dist: fileURLToPath(dir), pages, site, root, logger });
				} catch (err) {
					// 여기서 실패해도 사이트는 그대로 만들어집니다. 사이트맵만 날짜 없이 나가요.
					current = null;
					logger.warn(`쪽 상태를 만들지 못했어요: ${err}`);
				}
			},
		},
	};
}
