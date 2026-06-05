import { PrismaClient, BurialStyle, TombstoneCategory } from '@prisma/client';

const prisma = new PrismaClient();

// 익명 이름 생성용
const adjectives = [
  'Anonymous', 'Mysterious', 'Silent', 'Wandering', 'Lost', 'Brave', 'Humble',
  'Curious', 'Sleepy', 'Hopeful', 'Weary', 'Gentle', 'Wild', 'Lonely', 'Wise'
];

const animals = [
  'Pigeon', 'Fox', 'Owl', 'Bear', 'Wolf', 'Rabbit', 'Deer', 'Crow', 'Cat',
  'Dog', 'Penguin', 'Koala', 'Panda', 'Tiger', 'Eagle', 'Whale', 'Dolphin'
];

function randomAnonymousName(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const animal = animals[Math.floor(Math.random() * animals.length)];
  return `${adj}${animal}`;
}

// Icons for anonymous profiles (lucide-react icon names)
const icons = [
  'moon', 'star', 'cloud', 'ghost', 'flame', 'sparkles',
  'skull', 'heart', 'feather', 'leaf', 'snowflake', 'sun',
  'eye', 'zap', 'droplet', 'wind', 'mountain', 'compass',
];

function randomIcon(): string {
  return icons[Math.floor(Math.random() * icons.length)];
}

// Avatar styles (auth.service.ts와 동일)
const AVATAR_STYLES = ['bottts', 'fun-emoji', 'thumbs', 'shapes'];

function generateRandomAvatarUrl(): string {
  const style = AVATAR_STYLES[Math.floor(Math.random() * AVATAR_STYLES.length)];
  const seed = Math.random().toString(36).substring(2, 15);
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${seed}`;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomElements<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// =============================
// 별 위치 생성 (균일 구면 분포 - 전체 구)
// =============================
function randomStarPosition(): { starTheta: number; starPhi: number } {
  // theta: 0 ~ 2π (경도, 선형 균일)
  const starTheta = Math.random() * 2 * Math.PI;

  // phi: 0 ~ π (위도, 균일 구면 분포)
  // cos(phi)를 [-1, 1]에서 균일하게 샘플링
  const cosPhi = Math.random() * 2 - 1;
  const starPhi = Math.acos(cosPhi);

  return { starTheta, starPhi };
}

const SEED_PASSWORD_HASH = process.env.SEED_PASSWORD_HASH ?? null;

// 실패 스토리 데이터 (새 카테고리 v2 사용)
const tombstoneData = [
  // === RELATIONSHIPS 💔 (이별, 우정, 가족, 거절, 썸) ===
  { title: 'The One That Got Away', story: 'Was too scared to confess. She married someone else last month.', hashtags: ['love', 'regret', 'coward'], category: TombstoneCategory.RELATIONSHIPS },
  { title: '7 Year Relationship', story: 'We grew apart. No drama, just slowly becoming strangers living together.', hashtags: ['relationship', 'sad', 'growth'], category: TombstoneCategory.RELATIONSHIPS },
  { title: 'Long Distance Promise', story: '3 years of "we\'ll make it work". We didn\'t. Distance always wins.', hashtags: ['ldr', 'love', 'distance'], category: TombstoneCategory.RELATIONSHIPS },
  { title: 'The Perfect Match', story: 'Dating app said 99% compatible. Lasted 2 weeks. Algorithm was wrong.', hashtags: ['dating', 'apps', 'irony'], category: TombstoneCategory.RELATIONSHIPS },
  { title: 'Friendzone Forever', story: '10 years of being "like a brother". Finally accepted it. Moving on.', hashtags: ['friendzone', 'unrequited', 'acceptance'], category: TombstoneCategory.RELATIONSHIPS },
  { title: 'Best Friend Betrayal', story: 'Told her my secret. Found out the whole office knew by Monday.', hashtags: ['friendship', 'betrayal', 'trust'], category: TombstoneCategory.RELATIONSHIPS },
  { title: 'Family Dinner Disaster', story: 'Finally came out to parents at Thanksgiving. Turkey wasn\'t the only thing that got roasted.', hashtags: ['family', 'comingout', 'holiday'], category: TombstoneCategory.RELATIONSHIPS },

  // === FAILURES 💀 - 번아웃/직장 스트레스 ===
  { title: 'Burnout Season', story: 'Worked 80 hours a week for 6 months. Boss said "that\'s the culture." Quit yesterday.', hashtags: ['burnout', 'toxic', 'quit'], category: TombstoneCategory.FAILURES },
  { title: 'Deadline Death March', story: 'Slept 4 hours total in 3 days to ship the feature. Client cancelled the project.', hashtags: ['deadline', 'crunch', 'wasted'], category: TombstoneCategory.FAILURES },
  { title: 'Imposter Syndrome', story: 'Got promoted to senior. Now I just google harder and pray nobody notices.', hashtags: ['imposter', 'anxiety', 'senior'], category: TombstoneCategory.FAILURES },
  { title: 'Infinite Meetings', story: '8 hours of meetings. 0 hours to actually work. Repeat daily for 2 years.', hashtags: ['meetings', 'corporate', 'trapped'], category: TombstoneCategory.FAILURES },
  { title: 'Startup Pressure', story: 'Investors wanted 10x growth. Team wanted work-life balance. I wanted sleep.', hashtags: ['startup', 'pressure', 'insomnia'], category: TombstoneCategory.FAILURES },
  { title: 'On-Call Nightmare', story: 'PagerDuty went off 47 times last month. At 3am. Every single time.', hashtags: ['oncall', 'devops', 'exhausted'], category: TombstoneCategory.FAILURES },

  // === FAILURES 💀 - 직장/사업 실패 ===
  { title: 'My First Startup', story: 'Spent 2 years building an app nobody wanted. Learned that validation comes before building.', hashtags: ['startup', 'failure', 'lesson'], category: TombstoneCategory.FAILURES },
  { title: 'The Coffee Shop Dream', story: 'Opened a cafe during COVID. Closed after 6 months. Lost my savings but gained perspective.', hashtags: ['business', 'covid', 'dreams'], category: TombstoneCategory.FAILURES },
  { title: 'Crypto Trading Career', story: 'Quit my job to trade crypto full-time. Lost 80% in 3 months. Back to corporate now.', hashtags: ['crypto', 'finance', 'regret'], category: TombstoneCategory.FAILURES },
  { title: 'Dropshipping Empire', story: 'Watched too many YouTube gurus. Made $200, spent $2000 on ads.', hashtags: ['dropshipping', 'scam', 'youtube'], category: TombstoneCategory.FAILURES },
  { title: 'Promotion Passed Over', story: '5 years of loyal service. Junior got promoted over me. Time to job hop.', hashtags: ['career', 'corporate', 'betrayal'], category: TombstoneCategory.FAILURES },
  { title: 'Startup Equity', story: 'Took equity over salary. Startup failed. Got paid in lessons.', hashtags: ['startup', 'equity', 'broke'], category: TombstoneCategory.FAILURES },
  { title: 'Remote Job', story: 'Moved to Bali for remote work. Fired 2 weeks later. Nice vacation though.', hashtags: ['remote', 'fired', 'travel'], category: TombstoneCategory.FAILURES },
  { title: 'Freelance Life', story: 'Quit to freelance. First client ghosted. Second didn\'t pay. Third was my mom.', hashtags: ['freelance', 'clients', 'struggle'], category: TombstoneCategory.FAILURES },

  // === FAILURES 💀 (다이어트, 시험, 면접, 목표, 포기) ===
  { title: 'Medical School Dreams', story: 'Failed the entrance exam 3 times. Now I\'m a happy nurse instead.', hashtags: ['medicine', 'dreams', 'alternative'], category: TombstoneCategory.FAILURES },
  { title: 'My PhD Journey', story: '6 years, no degree. Advisor left, funding cut. Corporate pays better anyway.', hashtags: ['phd', 'academia', 'pivot'], category: TombstoneCategory.FAILURES },
  { title: 'The Big Interview', story: 'Dream job at Google. Blanked on a LeetCode easy. Still hurts.', hashtags: ['interview', 'faang', 'anxiety'], category: TombstoneCategory.FAILURES },
  { title: 'My Side Project', story: 'Built it for 6 months. Launched to 0 users. Even my mom didn\'t sign up.', hashtags: ['sideproject', 'indie', 'launch'], category: TombstoneCategory.FAILURES },
  { title: 'Open Source Library', story: '2000 hours of work. 3 GitHub stars. All from alt accounts.', hashtags: ['opensource', 'github', 'ignored'], category: TombstoneCategory.FAILURES },
  { title: 'The Novel', story: 'Wrote 80,000 words. 47 rejection letters. Trunk novel now.', hashtags: ['writing', 'rejection', 'art'], category: TombstoneCategory.FAILURES },
  { title: 'YouTube Channel', story: '200 videos over 3 years. Peak: 47 views. My dog was in that one.', hashtags: ['youtube', 'creator', 'grind'], category: TombstoneCategory.FAILURES },
  { title: 'Mobile Game', story: 'Solo dev for 2 years. 12 downloads. 11 were test devices.', hashtags: ['gamedev', 'indie', 'mobile'], category: TombstoneCategory.FAILURES },
  { title: 'New Year Resolution', story: 'Gym membership since January. Went twice. It\'s December now.', hashtags: ['fitness', 'resolution', 'lazy'], category: TombstoneCategory.FAILURES },
  { title: 'Learning Japanese', story: 'Duolingo streak: 847 days. Can\'t order food in Tokyo.', hashtags: ['language', 'duolingo', 'fail'], category: TombstoneCategory.FAILURES },
  { title: 'Marathon Training', story: 'Signed up for a marathon. Made it to mile 3 of training. Knees said no.', hashtags: ['running', 'marathon', 'injury'], category: TombstoneCategory.FAILURES },
  { title: 'Podcast Launch', story: '50 episodes recorded. 0 published. Perfectionism won.', hashtags: ['podcast', 'perfectionism', 'unpublished'], category: TombstoneCategory.FAILURES },
  { title: 'Grad School Application', story: '12 applications. 12 rejections. Even safety schools said no.', hashtags: ['gradschool', 'rejection', 'education'], category: TombstoneCategory.FAILURES },
  { title: 'Tutorial Hell', story: '3 years of tutorials. Can\'t build without one. Forever a beginner.', hashtags: ['learning', 'tutorial', 'stuck'], category: TombstoneCategory.FAILURES },

  // === CRINGE 😳 (흑역사, 실수, 민망한 순간) ===
  { title: 'NFT Collection Launch', story: 'Minted 10,000 NFTs. Sold 3. To myself. By accident.', hashtags: ['nft', 'web3', 'cringe'], category: TombstoneCategory.CRINGE },
  { title: 'Production Database', story: 'DROP TABLE users; No backup. On a Friday. At 5pm.', hashtags: ['devops', 'sql', 'friday'], category: TombstoneCategory.CRINGE },
  { title: 'Git Push Force', story: 'Force pushed to main. Overwrote 3 months of work. Team still doesn\'t talk to me.', hashtags: ['git', 'mistake', 'team'], category: TombstoneCategory.CRINGE },
  { title: 'AWS Bill', story: 'Forgot to stop EC2 instances. $4,000 bill. Was a hobby project.', hashtags: ['aws', 'cloud', 'expensive'], category: TombstoneCategory.CRINGE },
  { title: 'Regex Solution', story: 'Solved it with regex. Now I have two problems. And a migraine.', hashtags: ['regex', 'programming', 'headache'], category: TombstoneCategory.CRINGE },
  { title: 'Conference Talk', story: 'First tech talk. Slides crashed. Improvised. Audience left.', hashtags: ['conference', 'speaking', 'disaster'], category: TombstoneCategory.CRINGE },
  { title: 'Cooking Show Audition', story: 'Applied for MasterChef. Burned water during audition. Didn\'t know that was possible.', hashtags: ['cooking', 'audition', 'impossible'], category: TombstoneCategory.CRINGE },
  { title: 'DIY Home Renovation', story: 'YouTube made it look easy. Flooded the basement. Called professionals.', hashtags: ['diy', 'home', 'youtube'], category: TombstoneCategory.CRINGE },
  { title: 'Electric Car Purchase', story: 'Bought an EV. Live in an apartment. No charger. Big brain move.', hashtags: ['ev', 'car', 'planning'], category: TombstoneCategory.CRINGE },
  { title: 'Hackathon Project', story: 'Built an amazing demo. Forgot to save. Laptop died. Presented nothing.', hashtags: ['hackathon', 'demo', 'backup'], category: TombstoneCategory.CRINGE },
  { title: 'Reply All Disaster', story: 'Sent "this meeting is pointless" to 500 people. Including the CEO.', hashtags: ['email', 'replyall', 'fired'], category: TombstoneCategory.CRINGE },

  // === REGRETS 😔 (후회, 놓친 기회, 상실) ===
  { title: 'Law School Debt', story: '$200k in loans, passed the bar, hate being a lawyer. Should\'ve been a teacher.', hashtags: ['law', 'debt', 'regret'], category: TombstoneCategory.REGRETS },
  { title: 'Technical Debt', story: '"We\'ll refactor later" - me, 3 years ago. There is no later.', hashtags: ['techdebt', 'code', 'lies'], category: TombstoneCategory.REGRETS },
  { title: 'Stock Market Timing', story: 'Sold everything in March 2020. Market doubled after.', hashtags: ['stocks', 'timing', 'fomo'], category: TombstoneCategory.REGRETS },
  { title: 'Bitcoin Pizza', story: 'Sold 10 BTC in 2015 for pizza money. Would be $400k now.', hashtags: ['bitcoin', 'pizza', 'pain'], category: TombstoneCategory.REGRETS },
  { title: 'Sourdough Phase', story: 'COVID sourdough starter. Named him Kevin. Kevin died. RIP Kevin.', hashtags: ['sourdough', 'covid', 'rip'], category: TombstoneCategory.REGRETS },
  { title: 'Plant Parent', story: 'Killed a cactus. It needed water once a month. I gave it love instead.', hashtags: ['plants', 'cactus', 'death'], category: TombstoneCategory.REGRETS },
  { title: 'Minimalism Journey', story: 'Donated everything for minimalism. Bought it all back on Amazon.', hashtags: ['minimalism', 'consumerism', 'cycle'], category: TombstoneCategory.REGRETS },
  { title: 'Research Paper', story: 'Spent a year on a paper. Got scooped 2 days before submission.', hashtags: ['research', 'academia', 'timing'], category: TombstoneCategory.REGRETS },
  { title: 'Meditation Practice', story: 'Tried to meditate daily. Thoughts won. Inner peace remains elusive.', hashtags: ['meditation', 'mindfulness', 'chaos'], category: TombstoneCategory.REGRETS },

  // === SECRETS 🤫 (비밀, 고백, 죄책감) ===
  { title: 'The White Lie', story: 'Told my parents I graduated. It\'s been 5 years. Still "job hunting."', hashtags: ['secret', 'parents', 'lie'], category: TombstoneCategory.SECRETS },
  { title: 'Fake Reference', story: 'Asked my friend to pretend to be my old manager. Got the job. Living in fear.', hashtags: ['reference', 'fake', 'anxiety'], category: TombstoneCategory.SECRETS },
  { title: 'Office Crush Confession', story: 'Sent a love letter to my coworker. Anonymous. She read it out loud at lunch. Laughing.', hashtags: ['crush', 'confession', 'humiliation'], category: TombstoneCategory.SECRETS },
  { title: 'Hidden Side Hustle', story: 'Running a business during work hours. Manager thinks I\'m just "really productive."', hashtags: ['sidehustle', 'secret', 'risky'], category: TombstoneCategory.SECRETS },
  { title: 'Therapy Secret', story: 'Told everyone I\'m "going to the gym." Actually going to therapy. Best decision ever.', hashtags: ['therapy', 'mentalhealth', 'secret'], category: TombstoneCategory.SECRETS },
  { title: 'Ghosted My Best Friend', story: 'Slowly stopped replying. It\'s been 3 years. I miss them but don\'t know how to explain.', hashtags: ['ghosting', 'guilt', 'friendship'], category: TombstoneCategory.SECRETS },

  // === DREAMS 🌟 (포기한 꿈, 바뀐 목표) ===
  { title: 'Astronaut Dream', story: 'Wanted to go to space since I was 5. Bad eyesight said no. Now I watch SpaceX launches and cry.', hashtags: ['astronaut', 'space', 'childhood'], category: TombstoneCategory.DREAMS },
  { title: 'Olympic Athlete', story: 'Trained for 10 years. Injury at 17. Watched my teammates on TV instead.', hashtags: ['olympics', 'sports', 'injury'], category: TombstoneCategory.DREAMS },
  { title: 'The Band', story: 'We were going to be famous. Now we\'re all accountants with Spotify playlists nobody follows.', hashtags: ['music', 'band', 'dreams'], category: TombstoneCategory.DREAMS },
  { title: 'Art School Dreams', story: 'Parents said "real job first." 15 years later, still doodling in meetings.', hashtags: ['art', 'career', 'regret'], category: TombstoneCategory.DREAMS },
  { title: 'Travel The World', story: 'Planned to backpack across Europe after college. Got a job instead. Still haven\'t left.', hashtags: ['travel', 'adventure', 'someday'], category: TombstoneCategory.DREAMS },
  { title: 'Write A Novel', story: 'Started 47 drafts. Finished 0. The stories live in my head rent-free.', hashtags: ['writing', 'novel', 'unfinished'], category: TombstoneCategory.DREAMS },

  // === OLD_ME 🦋 (과거의 나, 성장, 변화) ===
  { title: 'People Pleaser Era', story: 'Said yes to everything. Everyone loved me. I hated myself. Finally learned to say no.', hashtags: ['growth', 'boundaries', 'healing'], category: TombstoneCategory.OLD_ME },
  { title: 'Toxic Positivity', story: 'Was always "fine." Suppressed everything. Exploded eventually. Now I feel my feelings.', hashtags: ['mentalhealth', 'growth', 'authentic'], category: TombstoneCategory.OLD_ME },
  { title: 'The Perfectionist', story: 'Nothing was ever good enough. Paralyzed by fear of failure. Now I ship imperfect things.', hashtags: ['perfectionism', 'growth', 'progress'], category: TombstoneCategory.OLD_ME },
  { title: 'Comparison Trap', story: 'Spent years measuring my life against Instagram. Deleted the app. Found peace.', hashtags: ['socialmedia', 'comparison', 'peace'], category: TombstoneCategory.OLD_ME },
  { title: 'The Angry One', story: 'Used to rage at everything. Therapy, meditation, and time. Calm now. Mostly.', hashtags: ['anger', 'healing', 'therapy'], category: TombstoneCategory.OLD_ME },
  { title: 'Workaholic Identity', story: 'My job was my personality. Got laid off. Had to rediscover who I actually am.', hashtags: ['identity', 'work', 'growth'], category: TombstoneCategory.OLD_ME },

  // === LOSS 🕯️ (상실, 사별, 잃어버린 것) ===
  { title: 'Grandma\'s Recipe', story: 'She always said she\'d teach me. We ran out of time. The secret ingredient died with her.', hashtags: ['grandma', 'family', 'loss'], category: TombstoneCategory.LOSS },
  { title: 'The Phone Call', story: 'Missed his last call. Was too busy. He passed that night. Still haunts me.', hashtags: ['regret', 'loss', 'family'], category: TombstoneCategory.LOSS },
  { title: 'Childhood Home', story: 'Parents sold the house. 20 years of memories. New owners painted over our height marks.', hashtags: ['home', 'childhood', 'nostalgia'], category: TombstoneCategory.LOSS },
  { title: 'The Old Gang', story: 'We were inseparable. Life happened. Now we\'re Facebook friends who never talk.', hashtags: ['friends', 'growing', 'apart'], category: TombstoneCategory.LOSS },
  { title: 'My Dog', story: '14 years together. Had to say goodbye last month. His spot on the couch is still empty.', hashtags: ['pet', 'dog', 'grief'], category: TombstoneCategory.LOSS },
  { title: 'Innocence', story: 'Remember when we thought adults had it figured out? Miss that naivety sometimes.', hashtags: ['growing', 'innocence', 'adult'], category: TombstoneCategory.LOSS },

  // === OTHER 🪦 (위에 없는 것들) ===
  { title: 'Vinyl Collection', story: 'Spent $5k on vinyl. Don\'t own a record player. It\'s aesthetic.', hashtags: ['vinyl', 'hipster', 'aesthetic'], category: TombstoneCategory.OTHER },
  { title: 'Mechanical Keyboard', story: 'Spent $800 on a keyboard. Still can\'t code. But the clicks are nice.', hashtags: ['keyboard', 'hobby', 'expensive'], category: TombstoneCategory.OTHER },
  { title: 'Standing Desk', story: 'Bought standing desk for health. Stand 0 minutes daily. $600 well spent.', hashtags: ['desk', 'health', 'unused'], category: TombstoneCategory.OTHER },
  { title: 'Domain Hoarding', story: 'Own 47 domains. Built 0 projects. Annual renewal: $500.', hashtags: ['domains', 'ideas', 'hoarding'], category: TombstoneCategory.OTHER },
  { title: 'Subscription Graveyard', story: '12 streaming services. Watch one show on Netflix. $200/month.', hashtags: ['subscriptions', 'streaming', 'money'], category: TombstoneCategory.OTHER },
];

// Ascended stories (성공적으로 극복한 케이스)
const ascendedStories = [
  'After 2 years of therapy and self-reflection, I finally started a new business that\'s actually profitable.',
  'Used the rejection as motivation. Now working at an even better company.',
  'The failure taught me what I really wanted. Found my true passion.',
  'Lost everything but rebuilt stronger. Now helping others avoid my mistakes.',
  'That failure was the best thing that happened. Led me to my current success.',
];

// 위치 데이터 (continent 코드: NA, SA, EU, AS, AF, OC, AN)
const locations = [
  { name: 'Silicon Valley', lat: 37.3875, lng: -122.0575, country: 'US', continent: 'NA', city: 'San Jose', state: 'California' },
  { name: 'San Francisco', lat: 37.7749, lng: -122.4194, country: 'US', continent: 'NA', city: 'San Francisco', state: 'California' },
  { name: 'New York', lat: 40.7128, lng: -74.006, country: 'US', continent: 'NA', city: 'New York', state: 'New York' },
  { name: 'Seattle', lat: 47.6062, lng: -122.3321, country: 'US', continent: 'NA', city: 'Seattle', state: 'Washington' },
  { name: 'Austin', lat: 30.2672, lng: -97.7431, country: 'US', continent: 'NA', city: 'Austin', state: 'Texas' },
  { name: 'Toronto', lat: 43.6532, lng: -79.3832, country: 'CA', continent: 'NA', city: 'Toronto', state: 'Ontario' },
  { name: 'London', lat: 51.5074, lng: -0.1278, country: 'GB', continent: 'EU', city: 'London', state: 'England' },
  { name: 'Berlin', lat: 52.52, lng: 13.405, country: 'DE', continent: 'EU', city: 'Berlin', state: 'Berlin' },
  { name: 'Paris', lat: 48.8566, lng: 2.3522, country: 'FR', continent: 'EU', city: 'Paris', state: 'Île-de-France' },
  { name: 'Amsterdam', lat: 52.3676, lng: 4.9041, country: 'NL', continent: 'EU', city: 'Amsterdam', state: 'North Holland' },
  { name: 'Stockholm', lat: 59.3293, lng: 18.0686, country: 'SE', continent: 'EU', city: 'Stockholm', state: 'Stockholm' },
  { name: 'Seoul', lat: 37.5665, lng: 126.978, country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul' },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503, country: 'JP', continent: 'AS', city: 'Tokyo', state: 'Tokyo' },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198, country: 'SG', continent: 'AS', city: 'Singapore', state: 'Singapore' },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946, country: 'IN', continent: 'AS', city: 'Bangalore', state: 'Karnataka' },
  { name: 'Shanghai', lat: 31.2304, lng: 121.4737, country: 'CN', continent: 'AS', city: 'Shanghai', state: 'Shanghai' },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093, country: 'AU', continent: 'OC', city: 'Sydney', state: 'New South Wales' },
  { name: 'Melbourne', lat: -37.8136, lng: 144.9631, country: 'AU', continent: 'OC', city: 'Melbourne', state: 'Victoria' },
  { name: 'São Paulo', lat: -23.5505, lng: -46.6333, country: 'BR', continent: 'SA', city: 'São Paulo', state: 'São Paulo' },
  { name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, country: 'AR', continent: 'SA', city: 'Buenos Aires', state: 'Buenos Aires' },
  { name: 'Cape Town', lat: -33.9249, lng: 18.4241, country: 'ZA', continent: 'AF', city: 'Cape Town', state: 'Western Cape' },
  { name: 'Lagos', lat: 6.5244, lng: 3.3792, country: 'NG', continent: 'AF', city: 'Lagos', state: 'Lagos' },
];

// 전 세계 주요 도시 핫스팟 (지도용 mock 데이터)
// 실제 POI 데이터 (Google Places API primaryType 포함)
const POI_HOTSPOTS = [
  // === 한국 POI ===
  { lat: 37.5512, lng: 126.9882, spread: 0.002, count: 35, name: 'N Seoul Tower', nameEn: 'N Seoul Tower', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'tourist_attraction' },
  { lat: 37.5796, lng: 126.9770, spread: 0.002, count: 30, name: 'Gyeongbokgung Palace', nameEn: 'Gyeongbokgung Palace', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'tourist_attraction' },
  { lat: 37.5110, lng: 127.0980, spread: 0.003, count: 40, name: 'Lotte World Tower', nameEn: 'Lotte World Tower', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'tourist_attraction' },
  { lat: 37.5662, lng: 126.9784, spread: 0.002, count: 25, name: 'Cheonggyecheon Stream', nameEn: 'Cheonggyecheon Stream', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'park' },
  { lat: 35.1544, lng: 129.1180, spread: 0.002, count: 20, name: 'Haedong Yonggungsa Temple', nameEn: 'Haedong Yonggungsa Temple', country: 'KR', continent: 'AS', city: 'Busan', state: 'Busan', primaryType: 'place_of_worship' },

  // === 일본 POI ===
  { lat: 35.6586, lng: 139.7454, spread: 0.002, count: 45, name: 'Tokyo Tower', nameEn: 'Tokyo Tower', country: 'JP', continent: 'AS', city: 'Tokyo', state: 'Tokyo', primaryType: 'tourist_attraction' },
  { lat: 35.7148, lng: 139.7967, spread: 0.002, count: 35, name: 'Senso-ji Temple', nameEn: 'Senso-ji Temple', country: 'JP', continent: 'AS', city: 'Tokyo', state: 'Tokyo', primaryType: 'place_of_worship' },
  { lat: 35.6595, lng: 139.7006, spread: 0.002, count: 50, name: 'Shibuya Crossing', nameEn: 'Shibuya Crossing', country: 'JP', continent: 'AS', city: 'Tokyo', state: 'Tokyo', primaryType: 'tourist_attraction' },
  { lat: 34.9676, lng: 135.7728, spread: 0.002, count: 30, name: 'Fushimi Inari Shrine', nameEn: 'Fushimi Inari Shrine', country: 'JP', continent: 'AS', city: 'Kyoto', state: 'Kyoto', primaryType: 'place_of_worship' },
  { lat: 34.6687, lng: 135.4321, spread: 0.002, count: 25, name: 'Osaka Castle', nameEn: 'Osaka Castle', country: 'JP', continent: 'AS', city: 'Osaka', state: 'Osaka', primaryType: 'museum' },

  // === 미국 POI ===
  { lat: 40.6892, lng: -74.0445, spread: 0.001, count: 60, name: 'Statue of Liberty', nameEn: 'Statue of Liberty', country: 'US', continent: 'NA', city: 'New York', state: 'New York', primaryType: 'tourist_attraction' },
  { lat: 40.7484, lng: -73.9857, spread: 0.002, count: 55, name: 'Empire State Building', nameEn: 'Empire State Building', country: 'US', continent: 'NA', city: 'New York', state: 'New York', primaryType: 'tourist_attraction' },
  { lat: 40.7580, lng: -73.9855, spread: 0.003, count: 50, name: 'Times Square', nameEn: 'Times Square', country: 'US', continent: 'NA', city: 'New York', state: 'New York', primaryType: 'tourist_attraction' },
  { lat: 37.8199, lng: -122.4783, spread: 0.002, count: 45, name: 'Golden Gate Bridge', nameEn: 'Golden Gate Bridge', country: 'US', continent: 'NA', city: 'San Francisco', state: 'California', primaryType: 'tourist_attraction' },
  { lat: 34.1341, lng: -118.3215, spread: 0.003, count: 40, name: 'Hollywood Sign', nameEn: 'Hollywood Sign', country: 'US', continent: 'NA', city: 'Los Angeles', state: 'California', primaryType: 'tourist_attraction' },
  { lat: 36.1070, lng: -112.1129, spread: 0.01, count: 35, name: 'Grand Canyon', nameEn: 'Grand Canyon', country: 'US', continent: 'NA', city: 'Grand Canyon Village', state: 'Arizona', primaryType: 'park' },
  { lat: 36.1126, lng: -115.1729, spread: 0.003, count: 40, name: 'Bellagio Fountains', nameEn: 'Bellagio Fountains', country: 'US', continent: 'NA', city: 'Las Vegas', state: 'Nevada', primaryType: 'tourist_attraction' },

  // === 유럽 POI ===
  { lat: 48.8584, lng: 2.2945, spread: 0.002, count: 70, name: 'Eiffel Tower', nameEn: 'Eiffel Tower', country: 'FR', continent: 'EU', city: 'Paris', state: 'Île-de-France', primaryType: 'tourist_attraction' },
  { lat: 48.8606, lng: 2.3376, spread: 0.002, count: 55, name: 'Louvre Museum', nameEn: 'Louvre Museum', country: 'FR', continent: 'EU', city: 'Paris', state: 'Île-de-France', primaryType: 'museum' },
  { lat: 51.5014, lng: -0.1419, spread: 0.002, count: 50, name: 'Big Ben', nameEn: 'Big Ben', country: 'GB', continent: 'EU', city: 'London', state: 'England', primaryType: 'tourist_attraction' },
  { lat: 51.5081, lng: -0.0759, spread: 0.002, count: 45, name: 'Tower of London', nameEn: 'Tower of London', country: 'GB', continent: 'EU', city: 'London', state: 'England', primaryType: 'museum' },
  { lat: 41.8902, lng: 12.4922, spread: 0.002, count: 60, name: 'Colosseum', nameEn: 'Colosseum', country: 'IT', continent: 'EU', city: 'Rome', state: 'Lazio', primaryType: 'tourist_attraction' },
  { lat: 41.9029, lng: 12.4534, spread: 0.001, count: 50, name: 'Vatican City', nameEn: 'Vatican City', country: 'VA', continent: 'EU', city: 'Vatican City', state: 'Vatican', primaryType: 'place_of_worship' },
  { lat: 41.4036, lng: 2.1744, spread: 0.002, count: 45, name: 'Sagrada Familia', nameEn: 'Sagrada Familia', country: 'ES', continent: 'EU', city: 'Barcelona', state: 'Catalonia', primaryType: 'place_of_worship' },
  { lat: 52.5163, lng: 13.3777, spread: 0.002, count: 40, name: 'Brandenburg Gate', nameEn: 'Brandenburg Gate', country: 'DE', continent: 'EU', city: 'Berlin', state: 'Berlin', primaryType: 'tourist_attraction' },
  { lat: 52.3730, lng: 4.8932, spread: 0.002, count: 35, name: 'Anne Frank House', nameEn: 'Anne Frank House', country: 'NL', continent: 'EU', city: 'Amsterdam', state: 'North Holland', primaryType: 'museum' },
  { lat: 50.0865, lng: 14.4114, spread: 0.002, count: 30, name: 'Charles Bridge', nameEn: 'Charles Bridge', country: 'CZ', continent: 'EU', city: 'Prague', state: 'Prague', primaryType: 'tourist_attraction' },

  // === 아시아/기타 POI ===
  { lat: 31.2400, lng: 121.4997, spread: 0.002, count: 50, name: 'The Bund', nameEn: 'The Bund', country: 'CN', continent: 'AS', city: 'Shanghai', state: 'Shanghai', primaryType: 'tourist_attraction' },
  { lat: 39.9163, lng: 116.3972, spread: 0.003, count: 55, name: 'Forbidden City', nameEn: 'Forbidden City', country: 'CN', continent: 'AS', city: 'Beijing', state: 'Beijing', primaryType: 'museum' },
  { lat: 40.4319, lng: 116.5704, spread: 0.01, count: 45, name: 'Great Wall of China', nameEn: 'Great Wall of China', country: 'CN', continent: 'AS', city: 'Beijing', state: 'Beijing', primaryType: 'tourist_attraction' },
  { lat: 1.2867, lng: 103.8545, spread: 0.002, count: 40, name: 'Marina Bay Sands', nameEn: 'Marina Bay Sands', country: 'SG', continent: 'AS', city: 'Singapore', state: 'Singapore', primaryType: 'lodging' },
  { lat: 22.2855, lng: 114.1577, spread: 0.002, count: 35, name: 'Victoria Peak', nameEn: 'Victoria Peak', country: 'HK', continent: 'AS', city: 'Hong Kong', state: 'Hong Kong', primaryType: 'tourist_attraction' },
  { lat: 13.4125, lng: 103.8670, spread: 0.003, count: 45, name: 'Angkor Wat', nameEn: 'Angkor Wat', country: 'KH', continent: 'AS', city: 'Siem Reap', state: 'Siem Reap', primaryType: 'place_of_worship' },
  { lat: 27.1751, lng: 78.0421, spread: 0.002, count: 50, name: 'Taj Mahal', nameEn: 'Taj Mahal', country: 'IN', continent: 'AS', city: 'Agra', state: 'Uttar Pradesh', primaryType: 'tourist_attraction' },
  { lat: -33.8568, lng: 151.2153, spread: 0.002, count: 40, name: 'Sydney Opera House', nameEn: 'Sydney Opera House', country: 'AU', continent: 'OC', city: 'Sydney', state: 'New South Wales', primaryType: 'performing_arts_theater' },
  { lat: 25.1972, lng: 55.2744, spread: 0.002, count: 55, name: 'Burj Khalifa', nameEn: 'Burj Khalifa', country: 'AE', continent: 'AS', city: 'Dubai', state: 'Dubai', primaryType: 'tourist_attraction' },
  { lat: -22.9519, lng: -43.2105, spread: 0.002, count: 45, name: 'Christ the Redeemer', nameEn: 'Christ the Redeemer', country: 'BR', continent: 'SA', city: 'Rio de Janeiro', state: 'Rio de Janeiro', primaryType: 'tourist_attraction' },
];

// 지역 데이터 (region - Hot in View에서 제외됨)
const REGION_HOTSPOTS = [
  // === 한국 ===
  { lat: 37.4979, lng: 127.0276, spread: 0.008, count: 50, name: 'Gangnam', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'sublocality' },
  { lat: 37.5563, lng: 126.922, spread: 0.008, count: 45, name: 'Hongdae', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'sublocality' },
  { lat: 37.534, lng: 126.9948, spread: 0.006, count: 30, name: 'Itaewon', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'sublocality' },
  { lat: 37.5636, lng: 126.986, spread: 0.005, count: 25, name: 'Myeongdong', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'sublocality' },
  { lat: 37.5133, lng: 127.1001, spread: 0.008, count: 30, name: 'Jamsil', country: 'KR', continent: 'AS', city: 'Seoul', state: 'Seoul', primaryType: 'sublocality' },
  { lat: 35.1631, lng: 129.1635, spread: 0.008, count: 35, name: 'Haeundae', country: 'KR', continent: 'AS', city: 'Busan', state: 'Busan', primaryType: 'sublocality' },

  // === 일본 ===
  { lat: 35.6762, lng: 139.6503, spread: 0.02, count: 60, name: 'Shibuya District', country: 'JP', continent: 'AS', city: 'Tokyo', state: 'Tokyo', primaryType: 'sublocality' },
  { lat: 34.6937, lng: 135.5023, spread: 0.015, count: 45, name: 'Namba', country: 'JP', continent: 'AS', city: 'Osaka', state: 'Osaka', primaryType: 'sublocality' },

  // === 미국 ===
  { lat: 40.7128, lng: -74.006, spread: 0.02, count: 80, name: 'Manhattan', country: 'US', continent: 'NA', city: 'New York', state: 'New York', primaryType: 'sublocality' },
  { lat: 34.0522, lng: -118.2437, spread: 0.03, count: 70, name: 'Downtown LA', country: 'US', continent: 'NA', city: 'Los Angeles', state: 'California', primaryType: 'sublocality' },
  { lat: 34.1381, lng: -118.3534, spread: 0.02, count: 40, name: 'Hollywood', country: 'US', continent: 'NA', city: 'Los Angeles', state: 'California', primaryType: 'neighborhood' },
  { lat: 25.7617, lng: -80.1918, spread: 0.015, count: 40, name: 'Miami Beach', country: 'US', continent: 'NA', city: 'Miami', state: 'Florida', primaryType: 'sublocality' },

  // === 유럽 ===
  { lat: 48.8566, lng: 2.3522, spread: 0.02, count: 65, name: 'Le Marais', country: 'FR', continent: 'EU', city: 'Paris', state: 'Île-de-France', primaryType: 'neighborhood' },
  { lat: 51.5125, lng: -0.1356, spread: 0.02, count: 50, name: 'Soho', country: 'GB', continent: 'EU', city: 'London', state: 'England', primaryType: 'neighborhood' },
  { lat: 52.52, lng: 13.405, spread: 0.02, count: 55, name: 'Mitte', country: 'DE', continent: 'EU', city: 'Berlin', state: 'Berlin', primaryType: 'sublocality' },
  { lat: 41.3851, lng: 2.1734, spread: 0.015, count: 50, name: 'Gothic Quarter', country: 'ES', continent: 'EU', city: 'Barcelona', state: 'Catalonia', primaryType: 'neighborhood' },

  // === 아시아 ===
  { lat: 22.3193, lng: 114.1694, spread: 0.015, count: 55, name: 'Central', country: 'HK', continent: 'AS', city: 'Hong Kong', state: 'Hong Kong', primaryType: 'sublocality' },
  { lat: 1.2838, lng: 103.8591, spread: 0.015, count: 50, name: 'Marina Bay', country: 'SG', continent: 'AS', city: 'Singapore', state: 'Singapore', primaryType: 'neighborhood' },
  { lat: 13.7563, lng: 100.5018, spread: 0.02, count: 60, name: 'Sukhumvit', country: 'TH', continent: 'AS', city: 'Bangkok', state: 'Bangkok', primaryType: 'sublocality' },
];

// 모든 핫스팟 합치기 (POI + Region)
const WORLD_HOTSPOTS = [...POI_HOTSPOTS, ...REGION_HOTSPOTS];

// 지도용 제목들 (짧고 캐주얼한)
const MAP_TITLES = [
  'My Diet Plan', 'New Year Resolution', 'That Drunk Text', 'Job Interview', 'My Startup Dream',
  'Learning Guitar', 'Gym Membership', 'Dating Life', 'Sleep Schedule', 'Social Life',
  'My Patience', 'Work-Life Balance', 'My Savings', 'That Relationship', 'My Motivation',
  'Early Morning Routine', 'My Confidence', 'First Impression', 'That Promise', 'My Pride',
  'Career Plan', 'My Anxiety', 'Old Habits', 'My Excuses', 'The Deadline',
  'My Free Time', 'Self Control', 'That Cringe Memory', 'My Productivity', 'Social Media Break',
  'Budget Plan', 'Fashion Sense', 'Shopping Addiction', 'My Wallet', 'Impulse Buying',
  'Stock Portfolio', 'Crypto Dreams', 'Investment Plan', 'Retirement Fund', 'Side Hustle',
  'Beach Body', 'Summer Romance', 'Vacation Plans', 'Surfing Dreams', 'Tan Goals',
  'Island Life', 'Peaceful Mind', 'Road Trip Plan', 'Digital Detox', 'Hallasan Hike',
  'Monday Motivation', 'Friday Energy', 'Weekend Plans', 'Coffee Addiction', 'Late Night Snacks',
  'Healthy Eating', 'Exercise Routine', 'Reading Habit', 'Language Learning', 'Coding Project',
  'My Portfolio', 'Side Project', 'Freelance Gig', 'My Resume', 'Cover Letter',
  'LinkedIn Profile', 'Networking Event', 'Public Speaking', 'Presentation Skills', 'Meeting Notes',
];

const burialStyles = Object.values(BurialStyle);
const categories = Object.values(TombstoneCategory);

async function main() {
  console.log('Cleaning database...');

  // 순서 중요: foreign key 때문에
  await prisma.comment.deleteMany();
  await prisma.respect.deleteMany();
  await prisma.report.deleteMany();
  await prisma.tombstoneParticipant.deleteMany();
  await prisma.tombstoneHashtag.deleteMany();
  await prisma.tombstone.deleteMany();
  await prisma.constellation.deleteMany();
  await prisma.hashtag.deleteMany();
  await prisma.place.deleteMany();
  await prisma.socialAccount.deleteMany();
  await prisma.magicLinkToken.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating users...');

  // MVP용 유저 데이터 (50명)
  const userProfiles = [
    // === 활발한 유저 (10명) - 5-10개 글 예상 ===
    { email: 'alex.wanderer@example.com', nickname: 'AlexWanderer', type: 'active' },
    { email: 'midnight.owl@example.com', nickname: 'MidnightOwl', type: 'active' },
    { email: 'coffee.addict@example.com', nickname: 'CoffeeAddict', type: 'active' },
    { email: 'seoul.dreamer@example.com', nickname: 'SeoulDreamer', type: 'active' },
    { email: 'lost.in.thoughts@example.com', nickname: 'LostInThoughts', type: 'active' },
    { email: 'chaos.theory@example.com', nickname: 'ChaosTheory', type: 'active' },
    { email: 'night.shift@example.com', nickname: 'NightShift', type: 'active' },
    { email: 'monday.blues@example.com', nickname: 'MondayBlues', type: 'active' },
    { email: 'pixel.pusher@example.com', nickname: 'PixelPusher', type: 'active' },
    { email: 'chronic.procrastinator@example.com', nickname: 'ChronicProcrastinator', type: 'active' },

    // === 보통 유저 (15명) - 2-4개 글 예상 ===
    { email: 'silent.observer@example.com', nickname: 'SilentObserver', type: 'regular' },
    { email: 'daydream.believer@example.com', nickname: 'DaydreamBeliever', type: 'regular' },
    { email: 'urban.nomad@example.com', nickname: 'UrbanNomad', type: 'regular' },
    { email: 'eternal.optimist@example.com', nickname: 'EternalOptimist', type: 'regular' },
    { email: 'casual.cynic@example.com', nickname: 'CasualCynic', type: 'regular' },
    { email: 'weekend.warrior@example.com', nickname: 'WeekendWarrior', type: 'regular' },
    { email: 'plant.parent@example.com', nickname: 'PlantParent', type: 'regular' },
    { email: 'snack.enthusiast@example.com', nickname: 'SnackEnthusiast', type: 'regular' },
    { email: 'cozy.hermit@example.com', nickname: 'CozyHermit', type: 'regular' },
    { email: 'starry.eyed@example.com', nickname: 'StarryEyed', type: 'regular' },
    { email: 'gentle.rebel@example.com', nickname: 'GentleRebel', type: 'regular' },
    { email: 'quiet.storm@example.com', nickname: 'QuietStorm', type: 'regular' },
    { email: 'neon.soul@example.com', nickname: 'NeonSoul', type: 'regular' },
    { email: 'cloud.chaser@example.com', nickname: 'CloudChaser', type: 'regular' },
    { email: 'mellow.vibes@example.com', nickname: 'MellowVibes', type: 'regular' },

    // === 가끔 유저 (15명) - 1개 글 예상 ===
    { email: 'once.upon@example.com', nickname: 'OnceUpon', type: 'casual' },
    { email: 'random.thought@example.com', nickname: 'RandomThought', type: 'casual' },
    { email: 'passing.by@example.com', nickname: 'PassingBy', type: 'casual' },
    { email: 'curious.cat@example.com', nickname: 'CuriousCat', type: 'casual' },
    { email: 'fleeting.moment@example.com', nickname: 'FleetingMoment', type: 'casual' },
    { email: 'here.briefly@example.com', nickname: 'HereBriefly', type: 'casual' },
    { email: 'just.visiting@example.com', nickname: 'JustVisiting', type: 'casual' },
    { email: 'one.time@example.com', nickname: 'OneTime', type: 'casual' },
    { email: 'shy.ghost@example.com', nickname: 'ShyGhost', type: 'casual' },
    { email: 'hesitant.heart@example.com', nickname: 'HesitantHeart', type: 'casual' },
    { email: 'soft.whisper@example.com', nickname: 'SoftWhisper', type: 'casual' },
    { email: 'quiet.echo@example.com', nickname: 'QuietEcho', type: 'casual' },
    { email: 'brief.encounter@example.com', nickname: 'BriefEncounter', type: 'casual' },
    { email: 'drifting.leaf@example.com', nickname: 'DriftingLeaf', type: 'casual' },
    { email: 'subtle.breeze@example.com', nickname: 'SubtleBreeze', type: 'casual' },

    // === 구경꾼 (10명) - 글 없음, 헌화/댓글만 ===
    { email: 'lurker.supreme@example.com', nickname: 'LurkerSupreme', type: 'lurker' },
    { email: 'shadow.reader@example.com', nickname: 'ShadowReader', type: 'lurker' },
    { email: 'silent.support@example.com', nickname: 'SilentSupport', type: 'lurker' },
    { email: 'invisible.friend@example.com', nickname: 'InvisibleFriend', type: 'lurker' },
    { email: 'ghost.mode@example.com', nickname: 'GhostMode', type: 'lurker' },
    { email: 'watching.quietly@example.com', nickname: 'WatchingQuietly', type: 'lurker' },
    { email: 'in.the.shadows@example.com', nickname: 'InTheShadows', type: 'lurker' },
    { email: 'background.character@example.com', nickname: 'BackgroundCharacter', type: 'lurker' },
    { email: 'ninja.viewer@example.com', nickname: 'NinjaViewer', type: 'lurker' },
    { email: 'anonymous.supporter@example.com', nickname: 'AnonymousSupporter', type: 'lurker' },
  ];

  // Admin 유저
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: SEED_PASSWORD_HASH,
      nickname: 'Admin',
      role: 'ADMIN',
      avatarUrl: generateRandomAvatarUrl(),
    },
  });

  // 일반 유저들 생성
  const users = await Promise.all(
    userProfiles.map((profile) =>
      prisma.user.create({
        data: {
          email: profile.email,
          password: SEED_PASSWORD_HASH,
          nickname: profile.nickname,
          role: 'USER',
          avatarUrl: generateRandomAvatarUrl(),
        },
      })
    )
  );

  // 유저 타입별 분류
  const activeUsers = users.slice(0, 10);
  const regularUsers = users.slice(10, 25);
  const casualUsers = users.slice(25, 40);
  const lurkerUsers = users.slice(40, 50);

  // 글 작성하는 유저들 (lurker 제외)
  const writingUsers = [...activeUsers, ...regularUsers, ...casualUsers];

  console.log(`Created ${users.length + 1} users (1 admin, ${activeUsers.length} active, ${regularUsers.length} regular, ${casualUsers.length} casual, ${lurkerUsers.length} lurkers)`);
  console.log('Creating tombstones...');

  // 50개의 Tombstone 생성
  const tombstones = [];
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const fiveYearsAgo = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());

  for (let i = 0; i < tombstoneData.length; i++) {
    const data = tombstoneData[i];
    const location = randomElement(locations);
    const isAscended = Math.random() < 0.15; // 15% 확률로 극복됨
    const user = randomElement(writingUsers);
    const anonymousName = randomAnonymousName();
    const anonymousIcon = randomIcon();

    const tombstone = await prisma.tombstone.create({
      data: {
        title: data.title,
        story: data.story,
        deathDate: randomDate(fiveYearsAgo, now),
        burialStyle: randomElement(burialStyles),
        anonymousName,
        icon: anonymousIcon,
        hashtags: data.hashtags, // 기존 배열 방식 유지 (하위 호환)
        category: data.category, // 콘텐츠 카테고리
        locationName: location.name,
        latitude: location.lat + (Math.random() - 0.5) * 0.1,
        longitude: location.lng + (Math.random() - 0.5) * 0.1,
        country: location.country,
        continent: location.continent,
        city: location.city,
        state: location.state,
        isAscended,
        ascensionStory: isAscended ? randomElement(ascendedStories) : null,
        ascendedAt: isAscended ? randomDate(oneYearAgo, now) : null,
        // 별 위치 (승천한 경우에만)
        ...(isAscended ? randomStarPosition() : {}),
        respectCount: Math.floor(Math.random() * 500),
        commentCount: Math.floor(Math.random() * 50),
        authorId: user.id,
        createdAt: randomDate(oneYearAgo, now),
      },
    });

    // 글쓴이 participant 생성
    await prisma.tombstoneParticipant.create({
      data: {
        userId: user.id,
        tombstoneId: tombstone.id,
        nickname: anonymousName,
        icon: anonymousIcon,
        isAuthor: true,
      },
    });

    // 해시태그 테이블에도 저장
    for (const tagName of data.hashtags) {
      const normalizedName = tagName.toLowerCase();

      // Hashtag upsert (없으면 생성, 있으면 usageCount 증가)
      const hashtag = await prisma.hashtag.upsert({
        where: { name: normalizedName },
        create: { name: normalizedName, usageCount: 1 },
        update: { usageCount: { increment: 1 } },
      });

      // TombstoneHashtag 연결
      await prisma.tombstoneHashtag.create({
        data: {
          tombstoneId: tombstone.id,
          hashtagId: hashtag.id,
        },
      });
    }

    tombstones.push(tombstone);
  }

  console.log(`Created ${tombstones.length} detailed tombstones`);

  // ===== 월드 핫스팟 기반 Place 생성 =====
  console.log('Creating places for world hotspots...');

  const placeMap = new Map<string, string>(); // hotspot.name -> place.id

  for (const hotspot of WORLD_HOTSPOTS) {
    const slug = hotspot.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Hot Score 계산 (seed용 간단 버전)
    const volumeScore = Math.log10(Math.max(hotspot.count, 1));
    const velocityScore = Math.floor(Math.random() * 5); // 랜덤 최근 활동
    const hotScore = (volumeScore + velocityScore) * 0.8; // time decay 시뮬레이션

    const pType = 'primaryType' in hotspot ? hotspot.primaryType : null;
    const place = await prisma.place.create({
      data: {
        googlePlaceId: `seed-${slug}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: hotspot.name,
        nameEn: 'nameEn' in hotspot ? (hotspot as { nameEn: string }).nameEn : hotspot.name,
        slug: slug,
        types: pType ? [pType, 'point_of_interest', 'establishment'] : [],
        primaryType: pType,
        latitude: hotspot.lat,
        longitude: hotspot.lng,
        country: hotspot.country,
        city: hotspot.city,
        state: hotspot.state,
        tombstoneCount: hotspot.count,
        totalRespects: Math.floor(Math.random() * hotspot.count * 10),
        hotScore: hotScore,
        lastBurialAt: randomDate(oneWeekAgo, now), // 최근 1주 내 랜덤
      },
    });

    placeMap.set(hotspot.name, place.id);
  }

  console.log(`Created ${placeMap.size} places`);

  // ===== 월드 핫스팟 기반 대량 tombstone 생성 (지도용) =====
  console.log('Creating world hotspot tombstones for map...');

  let hotspotTombstoneCount = 0;
  const batchSize = 100; // 배치 처리
  const hotspotTombstonesData: Parameters<typeof prisma.tombstone.createMany>[0]['data'] = [];

  for (const hotspot of WORLD_HOTSPOTS) {
    for (let i = 0; i < hotspot.count; i++) {
      // 랜덤 오프셋 (정규분포처럼 중심에 더 밀집)
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * Math.random() * hotspot.spread; // 제곱해서 중심 밀집

      const lat = hotspot.lat + Math.cos(angle) * distance;
      const lng = hotspot.lng + Math.sin(angle) * distance;
      const isAscended = Math.random() < 0.15;

      const hotspotPrimaryType = 'primaryType' in hotspot ? hotspot.primaryType : null;
      hotspotTombstonesData.push({
        title: randomElement(MAP_TITLES),
        story: `R.I.P. ${randomElement(MAP_TITLES)}. You will be missed.`,
        deathDate: randomDate(fiveYearsAgo, now),
        burialStyle: randomElement(burialStyles),
        anonymousName: randomAnonymousName(),
        icon: randomIcon(),
        hashtags: [],
        category: randomElement(categories), // 랜덤 콘텐츠 카테고리
        locationName: hotspot.name,
        placeName: hotspot.name,
        placeTypes: hotspotPrimaryType ? [hotspotPrimaryType, 'point_of_interest', 'establishment'] : [],
        placePrimaryType: hotspotPrimaryType,
        placeId: placeMap.get(hotspot.name),
        latitude: lat,
        longitude: lng,
        country: hotspot.country,
        continent: hotspot.continent,
        city: hotspot.city,
        state: hotspot.state,
        isAscended,
        ascensionStory: isAscended ? randomElement(ascendedStories) : null,
        ascendedAt: isAscended ? randomDate(oneYearAgo, now) : null,
        // 별 위치 (승천한 경우에만)
        ...(isAscended ? randomStarPosition() : {}),
        respectCount: Math.floor(Math.random() * 800) + 50,
        commentCount: 0,
        authorId: randomElement(writingUsers).id,
        createdAt: randomDate(oneYearAgo, now),
      });
    }
  }

  // 배치로 삽입 (성능 최적화)
  for (let i = 0; i < hotspotTombstonesData.length; i += batchSize) {
    const batch = hotspotTombstonesData.slice(i, i + batchSize);
    await prisma.tombstone.createMany({ data: batch });
    hotspotTombstoneCount += batch.length;

    if ((i + batchSize) % 500 === 0 || i + batchSize >= hotspotTombstonesData.length) {
      console.log(`  Created ${hotspotTombstoneCount}/${hotspotTombstonesData.length} hotspot tombstones...`);
    }
  }

  console.log(`Created ${hotspotTombstoneCount} world hotspot tombstones`);
  console.log(`Total tombstones: ${tombstones.length + hotspotTombstoneCount}`);

  // 일부 Tombstone에 댓글 추가
  console.log('Creating comments...');
  const commentMessages = [
    // 공감/위로
    'Rest in peace, fellow dreamer.',
    'This hit too close to home.',
    'We\'ve all been there. Stay strong.',
    'Pouring one out for you.',
    'At least you tried. Most people don\'t even do that.',
    'The graveyard of dreams grows larger...',
    'This hurts to read. Solidarity.',
    'Thanks for sharing. Makes me feel less alone.',
    'I felt this in my soul.',
    'Are you me? This is literally my story.',
    'Sending virtual hugs.',
    'You\'re not alone in this.',

    // 짧은 반응
    'F',
    'RIP',
    'Pain.',
    'Mood.',
    'Same.',
    'Felt that.',
    'Too real.',
    'Oof.',
    'Big mood.',

    // 유머
    'This is why I have trust issues.',
    'I came here to laugh, not to feel.',
    'Who gave you permission to attack me like this?',
    'I\'m in this picture and I don\'t like it.',
    'Stop calling me out like this.',

    // 격려
    'Tomorrow is a new day.',
    'You\'ll get through this.',
    'Failure is just a stepping stone.',
    'This too shall pass.',
    'Your next chapter will be better.',
  ];

  let commentCount = 0;
  for (const tombstone of tombstones.slice(0, 50)) { // 50개에 댓글
    const numComments = Math.floor(Math.random() * 8) + 2; // 2-9개 댓글
    for (let i = 0; i < numComments; i++) {
      const commentUser = randomElement(users);

      // 기존 participant 확인 (같은 묘비에서 동일 프로필 유지)
      let existingParticipant = await prisma.tombstoneParticipant.findUnique({
        where: {
          userId_tombstoneId: {
            userId: commentUser.id,
            tombstoneId: tombstone.id,
          },
        },
      });

      let commentNickname: string;
      let commentIcon: string;

      if (existingParticipant) {
        // 기존 participant가 있으면 그 프로필 사용
        commentNickname = existingParticipant.nickname;
        commentIcon = existingParticipant.icon;
      } else {
        // 없으면 새로 생성
        commentNickname = randomAnonymousName();
        commentIcon = randomIcon();

        // participant 등록
        await prisma.tombstoneParticipant.create({
          data: {
            userId: commentUser.id,
            tombstoneId: tombstone.id,
            nickname: commentNickname,
            icon: commentIcon,
            isAuthor: false,
          },
        });
      }

      await prisma.comment.create({
        data: {
          message: randomElement(commentMessages),
          anonymousName: commentNickname,
          icon: commentIcon,
          userId: commentUser.id,
          tombstoneId: tombstone.id,
        },
      });

      commentCount++;
    }
  }

  console.log(`Created ${commentCount} comments`);

  // 일부 Respect 추가 (더 많이)
  console.log('Creating respects...');
  let respectCount = 0;
  for (const tombstone of tombstones) {
    // 10-30명이 헌화
    const numRespects = Math.floor(Math.random() * 20) + 10;
    const usersToRespect = randomElements(users, Math.min(numRespects, users.length));
    for (const user of usersToRespect) {
      try {
        await prisma.respect.create({
          data: {
            userId: user.id,
            tombstoneId: tombstone.id,
          },
        });
        respectCount++;
      } catch {
        // 중복 무시
      }
    }
  }

  console.log(`Created ${respectCount} respects`);
  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
