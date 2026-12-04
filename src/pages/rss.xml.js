import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

// 2026-12-04: 글 본문 전체를 RSS에 넣습니다. 네이버 서치어드바이저가 RSS에는 본문 전체를 넣으라고 권해요.
// RSS 안에서는 /로 시작하는 주소가 통하지 않아서 링크와 그림 주소를 사이트 주소가 붙은 꼴로 바꿉니다.
export async function GET(context) {
	const site = String(context.site).replace(/\/+$/, '');
	const absolute = (html) =>
		html
			.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
			.replace(/\s(href|src)="\/(?!\/)/g, ` $1="${site}/`);
	const posts = (await getCollection('blog')).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		customData: '<language>ko-kr</language>',
		items: posts.map((post) => ({
			...post.data,
			link: `/blog/${post.id}/`,
			...(post.rendered?.html ? { content: absolute(post.rendered.html) } : {}),
		})),
	});
}
