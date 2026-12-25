// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import pageState, { EXCLUDE, stampSitemapItem } from './scripts/page-state.mjs';

// https://astro.build/config
export default defineConfig({
	// 사이트 CSS를 각 페이지에 포함해 화면을 막는 요청을 줄입니다.
	build: { inlineStylesheets: 'always' },
	// CSS를 줄일 때 맞추는 브라우저입니다(아이폰은 iOS 14까지). 정하지 않으면 Astro가 맨 새 브라우저에 맞춰 줄여서 (max-width: 720px)이 (width<=720px)로 바뀌는데,
	// iOS 15까지만 되는 아이폰 6s, 7, SE(1세대)는 이 글자를 못 읽어서 휴대폰 화면 대신 PC 모양이 나옵니다. (2026-12-25)
	vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari14', 'ios14'] } },
	site: 'https://connectmobile.kr',
	// pageState 는 sitemap 보다 앞에 둡니다. 쪽마다 내용이 바뀐 때를 계산해서 사이트맵의 lastmod 로 넘겨 줘요(scripts/page-state.mjs).
	integrations: [mdx(), pageState(), sitemap({ filter: (page) => !EXCLUDE.some((x) => page.includes(x)), serialize: stampSitemapItem })],
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson',
			cssVariable: '--font-atkinson',
			fallbacks: ['sans-serif'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/atkinson-regular.woff'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
					{
						src: ['./src/assets/fonts/atkinson-bold.woff'],
						weight: 700,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
});
