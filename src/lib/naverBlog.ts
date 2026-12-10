// 네이버 블로그 RSS에서 최신 글 목록을 가져옵니다. (사이트를 빌드할 때 한 번 실행됩니다)
export const NAVER_BLOG_URL = 'https://blog.naver.com/connect_mobile';
const RSS_URL = 'https://rss.blog.naver.com/connect_mobile.xml';

export type NaverPost = { title: string; link: string; date: Date };

// 홈페이지에는 선불폰·통신 관련 글만 보여 줍니다. IT 글(방문자 유입용)은 제외합니다.
// 1) 네이버 블로그 카테고리 이름이 아래 목록에 있으면 제외합니다. (IT 글을 'IT' 카테고리에 올리면 가장 확실합니다)
// 2) 제목에 통신 관련 단어가 하나도 없으면 제외합니다.
// 비교할 때는 모든 공백(특수 공백 포함)을 없애서, 카테고리 이름의 띄어쓰기가 달라도 같은 이름으로 봅니다.
// 2026-12-10: '휴대폰 IT정보' 카테고리는 목록에서 뺐습니다. 2026-11-21부터 이 카테고리에 개통, 유심, 이심 문제 해결 글을 올려서
// 11월 24일 뒤 새 글이 홈페이지에 하나도 나오지 않았기 때문입니다. 이 카테고리의 글은 이제 2)번 제목 단어로만 거릅니다.
// (기기 구매, 중고 시세 같은 글은 제목에 통신 단어가 없어서 그대로 빠집니다)
// 거르는 기준은 functions/api/naver-posts.js 와 같아요. 한쪽을 고치면 같이 고쳐 주세요.
const squash = (t: string) => t.replace(/\s+/g, '');
const EXCLUDE_CATEGORIES = ['IT', 'IT꿀팁', 'IT 정보', '아이티'].map(squash);
const TELECOM = /선불|후불|알뜰|유심|이심|SIM|듀얼심|APN|엠세이퍼|개통|요금제|번호이동|앤텔레콤|멤버십/i;

const pick = (xml: string, tag: string) => {
	const m = xml.match(new RegExp(`<${tag}>\\s*(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?\\s*</${tag}>`));
	return m ? m[1].trim() : '';
};

// 빌드 중 여러 페이지가 부르므로 RSS는 한 번만 받아 둡니다.
let cache: Promise<string> | null = null;
const loadXml = () => (cache ??= fetch(RSS_URL).then((r) => (r.ok ? r.text() : '')).catch(() => ''));

export async function getNaverPosts(limit = 6, filter = true): Promise<NaverPost[]> {
	try {
		const xml = await loadXml();
		if (!xml) return [];
		return xml
			.split('<item>')
			.slice(1)
			.map((item) => ({
				title: pick(item, 'title'),
				link: pick(item, 'link').replace(/\?fromRss.*$/, ''),
				date: new Date(pick(item, 'pubDate')),
				category: pick(item, 'category'),
			}))
			.filter((p) => p.title && p.link)
			.filter((p) => !filter || (!EXCLUDE_CATEGORIES.includes(squash(p.category)) && TELECOM.test(p.title)))
			.slice(0, limit)
			.map(({ title, link, date }) => ({ title, link, date }));
	} catch {
		return [];
	}
}
