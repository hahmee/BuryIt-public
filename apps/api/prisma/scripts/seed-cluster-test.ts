import { PrismaClient, BurialStyle } from '@prisma/client';

const prisma = new PrismaClient();

// 익명 이름 생성
const adjectives = ['Anonymous', 'Mysterious', 'Silent', 'Wandering', 'Lost', 'Brave', 'Humble', 'Curious', 'Sleepy', 'Hopeful'];
const animals = ['Pigeon', 'Fox', 'Owl', 'Bear', 'Wolf', 'Rabbit', 'Deer', 'Crow', 'Cat', 'Dog'];

function randomAnonymousName(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const animal = animals[Math.floor(Math.random() * animals.length)];
  return `${adj} ${animal}`;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 클러스터링 검증에 사용하는 핫스팟 위치들
const clusterHotspots = [
  // 서울 - 강남역 주변 (밀집)
  { name: '강남역', baseLat: 37.498, baseLng: 127.027, count: 25, spread: 0.005 },
  // 서울 - 홍대 주변 (밀집)
  { name: '홍대', baseLat: 37.556, baseLng: 126.923, count: 20, spread: 0.004 },
  // 서울 - 이태원 주변
  { name: '이태원', baseLat: 37.534, baseLng: 126.994, count: 15, spread: 0.003 },
  // 서울 - 명동
  { name: '명동', baseLat: 37.563, baseLng: 126.985, count: 10, spread: 0.002 },

  // 도쿄 - 시부야
  { name: 'Shibuya', baseLat: 35.659, baseLng: 139.700, count: 20, spread: 0.005 },
  // 도쿄 - 신주쿠
  { name: 'Shinjuku', baseLat: 35.689, baseLng: 139.699, count: 15, spread: 0.004 },

  // 뉴욕 - 타임스퀘어
  { name: 'Times Square', baseLat: 40.758, baseLng: -73.985, count: 25, spread: 0.005 },
  // 뉴욕 - 브루클린
  { name: 'Brooklyn', baseLat: 40.678, baseLng: -73.944, count: 15, spread: 0.006 },

  // 런던 - 피카딜리
  { name: 'Piccadilly', baseLat: 51.509, baseLng: -0.134, count: 15, spread: 0.004 },

  // 파리 - 에펠탑 근처
  { name: 'Eiffel Tower', baseLat: 48.858, baseLng: 2.294, count: 10, spread: 0.003 },
];

const stories = [
  { title: '첫 사업 실패', story: '2년간 아무도 원하지 않는 앱을 만들었다.', hashtags: ['startup', 'failure'] },
  { title: '주식 물타기', story: '떨어지는 칼날을 잡으려 했다. 손만 베었다.', hashtags: ['stock', 'loss'] },
  { title: '코인 올인', story: '비트코인 최고점에 올인. 반토막.', hashtags: ['crypto', 'bitcoin'] },
  { title: '고백 실패', story: '용기내서 고백했는데 "오빠로만" 들었다.', hashtags: ['love', 'rejection'] },
  { title: '면접 광탈', story: '드림컴퍼니 최종까지 갔다가 탈락.', hashtags: ['interview', 'job'] },
  { title: '유튜브 도전', story: '200개 영상 올렸는데 구독자 47명.', hashtags: ['youtube', 'creator'] },
  { title: '다이어트 실패', story: '3개월 식단 관리하다가 치킨에 무너졌다.', hashtags: ['diet', 'chicken'] },
  { title: '운동 작심삼일', story: '헬스장 1년 등록. 3번 갔다.', hashtags: ['gym', 'lazy'] },
  { title: '공부 실패', story: '수능 망했다. 재수도 망했다.', hashtags: ['exam', 'study'] },
  { title: '창업 실패', story: '카페 열었다가 6개월만에 폐업.', hashtags: ['cafe', 'business'] },
  { title: 'N잡 실패', story: '본업도 부업도 다 망했다.', hashtags: ['sidejob', 'failure'] },
  { title: '프로젝트 실패', story: '6개월 만든 사이드프로젝트, 유저 0명.', hashtags: ['project', 'indie'] },
  { title: '관계 파탄', story: '7년 연애 끝. 그냥 스르르 끝났다.', hashtags: ['relationship', 'breakup'] },
  { title: '이직 실패', story: '퇴사하고 이직하려니 아무데도 안 뽑아줌.', hashtags: ['job', 'unemployed'] },
  { title: '해외취업 실패', story: '미국 취업 준비 2년. 비자 거절.', hashtags: ['visa', 'abroad'] },
];

const burialStyles = Object.values(BurialStyle);
const SEED_PASSWORD_HASH = process.env.SEED_PASSWORD_HASH ?? null;

async function main() {
  console.log('🪦 Generating cluster test data...\n');

  // 먼저 테스트 유저 가져오기 또는 생성
  let user = await prisma.user.findFirst({ where: { email: 'cluster-test@example.com' } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: 'cluster-test@example.com',
        // Public demo seed only. Not a production credential.
        password: SEED_PASSWORD_HASH,
        nickname: 'ClusterTester',
        role: 'USER',
      },
    });
    console.log('Created test user: cluster-test@example.com');
  }

  let totalCreated = 0;

  for (const hotspot of clusterHotspots) {
    console.log(`📍 ${hotspot.name}: generating ${hotspot.count} tombstones...`);

    for (let i = 0; i < hotspot.count; i++) {
      const storyData = randomElement(stories);

      // 핫스팟 중심에서 랜덤하게 분산
      const lat = hotspot.baseLat + (Math.random() - 0.5) * hotspot.spread * 2;
      const lng = hotspot.baseLng + (Math.random() - 0.5) * hotspot.spread * 2;

      await prisma.tombstone.create({
        data: {
          title: `${storyData.title} #${i + 1}`,
          story: storyData.story,
          deathDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
          burialStyle: randomElement(burialStyles),
          anonymousName: randomAnonymousName(),
          hashtags: storyData.hashtags,
          locationName: hotspot.name,
          latitude: lat,
          longitude: lng,
          country: hotspot.name.includes('역') || hotspot.name.includes('대') || hotspot.name === '이태원' || hotspot.name === '명동' ? 'KR' :
                   hotspot.name.includes('Shibuya') || hotspot.name.includes('Shinjuku') ? 'JP' :
                   hotspot.name.includes('Square') || hotspot.name.includes('Brooklyn') ? 'US' :
                   hotspot.name.includes('Piccadilly') ? 'GB' : 'FR',
          city: hotspot.name.includes('역') || hotspot.name.includes('대') || hotspot.name === '이태원' || hotspot.name === '명동' ? 'Seoul' :
                hotspot.name.includes('Shibuya') || hotspot.name.includes('Shinjuku') ? 'Tokyo' :
                hotspot.name.includes('Square') || hotspot.name.includes('Brooklyn') ? 'New York' :
                hotspot.name.includes('Piccadilly') ? 'London' : 'Paris',
          respectCount: Math.floor(Math.random() * 200),
          commentCount: Math.floor(Math.random() * 30),
          authorId: user.id,
        },
      });

      totalCreated++;
    }
  }

  console.log(`\n✅ Created ${totalCreated} tombstones for cluster testing!`);
  console.log('\n📊 Distribution:');
  for (const hotspot of clusterHotspots) {
    console.log(`   ${hotspot.name}: ${hotspot.count} tombstones`);
  }
  console.log('\n🗺️  Test areas:');
  console.log('   - Seoul: 강남역(25), 홍대(20), 이태원(15), 명동(10)');
  console.log('   - Tokyo: Shibuya(20), Shinjuku(15)');
  console.log('   - New York: Times Square(25), Brooklyn(15)');
  console.log('   - London: Piccadilly(15)');
  console.log('   - Paris: Eiffel Tower(10)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
