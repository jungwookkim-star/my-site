// 영어 쪽(/en/…)이 함께 쓰는 요금제 설명과 지역 이름입니다. (2026-12-04, 영어 쪽을 여러 장으로 나누면서 /en/ 에서 옮겨 왔어요)
// 요금은 사이트 요금 데이터(src/data/prepaidPlans.ts)에서 읽어 옵니다. 요금이 바뀌면 영어 쪽도 같이 바뀝니다.
// 영어 설명은 요금 데이터의 통화, 문자, 데이터 칸을 그대로 옮긴 것이고, 새 사실을 더하지 않습니다.
import { items } from './planItems';
import { REGIONS } from '../data/regions';

type Net = 'KT network' | 'LG network';
export interface EnPlan {
	net: Net;
	name: string; // 한국어 요금제 이름 (예약 메시지와 창구에서 쓰는 이름)
	en: string;
	price: string; // '12,100' 처럼 '원'을 뺀 값
	featured: boolean; // /en/ 첫 쪽과 예약 카드에 보이는 8개
}

const rows: { net: Net; name: string; en: string; featured: boolean }[] = [
	{ net: 'KT network', name: '선불 LTE 기본1', en: 'Basic: 50 min calls, 30 texts, 300MB data', featured: true },
	{ net: 'KT network', name: '선불 300MB 라이트', en: 'Calls & texts included, 300MB data (then up to 1Mbps)', featured: true },
	{ net: 'KT network', name: 'LTE 선불 396 10.3GB', en: 'Calls & texts included, 10.3GB data (then up to 3Mbps)', featured: true },
	{ net: 'KT network', name: 'LTE 선불 459 20.3GB', en: 'Calls & texts included, 20.3GB data (then up to 3Mbps)', featured: true },
	{ net: 'KT network', name: 'LTE 선불선택 770', en: 'Calls & texts included, 11GB + 2GB per day (then up to 3Mbps)', featured: false },
	{ net: 'KT network', name: 'LTE 비디오', en: 'Calls & texts included, 100GB data (then up to 5Mbps)', featured: false },
	{ net: 'LG network', name: 'L망 선불 기본1', en: 'Basic: 50 min calls, 30 texts, 300MB data', featured: true },
	{ net: 'LG network', name: 'L망 선불 데이터 2.5GB', en: '100 min calls, 50 texts, 2.5GB data', featured: true },
	{ net: 'LG network', name: 'L망 선불 300분', en: '300 min calls, 300 texts, 300MB data (speed control up to 400Kbps)', featured: false },
	{ net: 'LG network', name: 'L망 선불 300M 라이트', en: 'Calls & texts included, 300MB data (speed control up to 1Mbps)', featured: false },
	{ net: 'LG network', name: 'L망 선불 396 10.3GB', en: 'Calls & texts included, 10.3GB data', featured: true },
	{ net: 'LG network', name: 'L망 5G 선불 20GB+', en: 'Calls & texts included, 20GB data + 3Mbps (5G)', featured: true },
];

const priceOf = (name: string) => items.find((i) => i.plan.name === name)?.plan.price.replace('원', '') ?? null;

// 요금 데이터에 없는 이름은 빼고 보여 줍니다(이름이 바뀌었을 때 틀린 요금이 나오지 않게).
export const EN_PLANS: EnPlan[] = rows.flatMap((r) => {
	const price = priceOf(r.name);
	return price ? [{ ...r, price }] : [];
});
export const EN_FEATURED = EN_PLANS.filter((r) => r.featured);

export const REGION_EN: Record<string, string> = {
	seoul: 'Seoul', busan: 'Busan', daegu: 'Daegu', incheon: 'Incheon', gwangju: 'Gwangju', daejeon: 'Daejeon', ulsan: 'Ulsan', sejong: 'Sejong',
	gyeonggi: 'Gyeonggi', gangwon: 'Gangwon', chungbuk: 'North Chungcheong', chungnam: 'South Chungcheong', jeonbuk: 'North Jeolla',
	jeonnam: 'South Jeolla', gyeongbuk: 'North Gyeongsang', gyeongnam: 'South Gyeongsang', jeju: 'Jeju',
};

// 대면 개통 사업장이 있는 시, 도 (세종은 없어요)
export const EN_REGIONS = REGIONS.filter((r) => r.centers.length > 0).map((r) => ({ slug: r.slug, ko: r.name, label: REGION_EN[r.slug] ?? r.name }));
