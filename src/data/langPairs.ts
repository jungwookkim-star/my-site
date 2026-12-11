// 한국어 쪽과 영어 쪽 가운데 "같은 일을 다른 말로 안내하는 쪽"의 짝입니다. (2026-12-11)
//
// 어디에 쓰나요
//   1) BaseHead 가 이 표를 보고 두 쪽 모두의 <head> 에 <link rel="alternate" hreflang> 을 넣습니다.
//      검색엔진은 두 쪽이 서로를 가리킬 때만 짝으로 봅니다. 한쪽에만 넣으면 소용이 없어서, 표 하나로 양쪽을 같이 만들어요.
//   2) 영어 쪽 위의 "한국어" 버튼과 한국어 쪽 아래의 "English" 링크가 첫 쪽이 아니라 짝이 되는 쪽으로 갑니다.
//
// 여기에 없는 것
//   - 첫 쪽끼리(/ 과 /en/, /zh/, /vi/, /ja/)는 예전부터 쪽마다 따로 넣고 있어요(src/pages/index.astro, en/index.astro, ForeignPage.astro).
//   - /en/what-to-bring/ 은 내용이 맞는 한국어 쪽이 따로 없어서(준비물은 /visit/ 안의 한 칸) 짝을 붙이지 않았어요.
//     맞지 않는 쪽끼리 묶으면 검색엔진에 틀린 신호를 주게 됩니다.
//
// 짝을 더할 때는 두 쪽이 정말 같은 일을 안내하는지 먼저 보고, 주소 끝의 / 까지 적어 주세요.
export const LANG_PAIRS: { ko: string; en: string }[] = [
	{ ko: '/plans/', en: '/en/plans/' },
	{ ko: '/faq/', en: '/en/faq/' },
	{ ko: '/visit/', en: '/en/how-to-reserve/' },
];

const norm = (pathname: string) => pathname.replace(/\/?$/, '/');

/** 이 주소가 속한 짝. 없으면 undefined */
export function pairOf(pathname: string) {
	const path = norm(pathname);
	return LANG_PAIRS.find((p) => p.ko === path || p.en === path);
}

/** <head> 에 넣을 hreflang 목록. 짝이 없는 쪽은 빈 목록입니다. 기본(x-default)은 한국어 쪽이에요. */
export function pairAlternates(pathname: string, site: string) {
	const pair = pairOf(pathname);
	if (!pair) return [];
	return [
		{ hreflang: 'ko', href: site + pair.ko },
		{ hreflang: 'en', href: site + pair.en },
		{ hreflang: 'x-default', href: site + pair.ko },
	];
}
