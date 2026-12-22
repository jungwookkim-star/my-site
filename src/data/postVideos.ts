// 글마다 붙이는 30초 영상(유튜브 쇼츠, 커넥트모바일 채널 @connectmobile_kr). 2026-12-15 사용자 "1번 글마다 영상 붙이기 만들어줘".
// 글 주소(slug)마다 영상 하나만. 새 쇼츠를 올리면 여기에 한 줄 더하고 맞는 글 주소를 적어요.
// 영상 id와 제목은 채널 RSS(feeds/videos.xml?channel_id=UCiaNROpp4kWcJjTrKSeTgpg)에서 2026-12-15에 확인했어요.

export type PostVideo = { id: string; title: string; note: string };

const VIDEOS: Record<string, PostVideo> = {
	steps20: {
		id: 'G38eHMR6zdA',
		title: '선불폰 셀프개통, 실제 화면 20단계를 30초로',
		note: '셀프개통 화면이 어떤 차례로 넘어가는지 먼저 훑어보세요.',
	},
	canI: {
		id: '9DCj100HTzU',
		title: '선불폰 셀프개통 나도 될까? 세 가지만 확인하세요',
		note: '나이와 국적, 준비물, 앤텔레콤 회선 세 가지로 셀프개통이 되는지 봐요.',
	},
	msafer: {
		id: 'V6Z1zoIE0Yk',
		title: '엠세이퍼 가입제한, 어디서 몇 시에 푸나요',
		note: '개통이 막히는 흔한 이유인 가입제한을 푸는 곳과 시간이에요.',
	},
	visit: {
		id: 'UwdPt-NMzf8',
		title: '외국인, 미성년자 선불폰 개통 준비물 30초 정리',
		note: '셀프개통이 안 되는 분들이 방문 개통 때 챙길 것을 모았어요.',
	},
};

// 글 주소 → 영상
const BY_POST: Record<string, keyof typeof VIDEOS> = {
	'activation-guide': 'steps20',
	'self-activation-10min': 'steps20',
	'activation-methods-compare': 'steps20',
	'self-activation-number-choice': 'steps20',
	'self-activation-face-auth': 'steps20',
	'self-activation-id-card': 'steps20',
	'self-activation-time-over': 'steps20',
	'usim-number-input': 'steps20',
	'self-activation-check-result': 'canI',
	'self-activation-already-has-line': 'canI',
	'prepaid-checklist-before-signup': 'canI',
	'used-phone-activation-check': 'canI',
	'what-is-prepaid-phone': 'canI',
	'prepaid-not-for-you': 'canI',
	'after-buying-unlocked-phone': 'canI',
	'second-phone-prepaid': 'canI',
	'self-activation-troubleshooting': 'msafer',
	'number-portability': 'msafer',
	'foreigner-minor-activation': 'visit',
	'foreigner-prepaid-activation': 'visit',
	'minor-prepaid-activation': 'visit',
	'visit-activation-reservation': 'visit',
};

export const videoForPost = (slug: string): PostVideo | undefined => {
	const key = BY_POST[slug];
	return key ? VIDEOS[key] : undefined;
};

export const videoByKey = (key: keyof typeof VIDEOS): PostVideo => VIDEOS[key];
