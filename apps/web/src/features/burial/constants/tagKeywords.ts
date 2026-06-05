// 태그 추천 키워드 매핑
// OCP: 새 태그/키워드 추가 시 이 맵에만 항목을 추가하면 된다.
// 매칭 로직(utils/generateTagSuggestions)은 수정 없이 그대로 동작.

export const TAG_KEYWORDS: Record<string, string[]> = {
  diet: [
    'diet',
    'weight',
    'gym',
    'workout',
    'exercise',
    'fitness',
    'calories',
    'keto',
    'fasting'
  ],
  startup: [
    'startup',
    'business',
    'founder',
    'company',
    'investor',
    'funding',
    'pivot'
  ],
  interview: ['interview', 'hiring', 'rejected', 'offer', 'hr', 'resume'],
  relationship: [
    'ex',
    'boyfriend',
    'girlfriend',
    'dating',
    'breakup',
    'love',
    'crush',
    'married',
    'divorce'
  ],
  career: [
    'job',
    'work',
    'promotion',
    'fired',
    'quit',
    'boss',
    'salary',
    'layoff',
    'burnout'
  ],
  crypto: ['crypto', 'bitcoin', 'btc', 'eth', 'coin', 'trading', 'nft', 'web3'],
  study: [
    'study',
    'exam',
    'test',
    'school',
    'university',
    'grade',
    'fail',
    'homework',
    'gpa'
  ],
  gym: ['gym', 'muscle', 'workout', 'fitness', 'running', 'marathon', 'gains'],
  language: [
    'language',
    'english',
    'spanish',
    'japanese',
    'duolingo',
    'fluent'
  ],
  productivity: [
    'productive',
    'morning',
    'routine',
    'habit',
    'wake',
    'early',
    'procrastinate',
    'lazy'
  ],
  coding: [
    'code',
    'coding',
    'programming',
    'developer',
    'bug',
    'project',
    'app',
    'deploy'
  ],
  social: [
    'social',
    'instagram',
    'twitter',
    'tiktok',
    'followers',
    'viral',
    'post',
    'sns',
    'influencer'
  ],
  money: [
    'money',
    'saving',
    'invest',
    'debt',
    'loan',
    'budget',
    'broke',
    'rent'
  ],
  hobby: [
    'guitar',
    'piano',
    'music',
    'art',
    'drawing',
    'photography',
    'hobby',
    'craft'
  ],
  travel: [
    'travel',
    'trip',
    'vacation',
    'flight',
    'abroad',
    'passport',
    'backpack'
  ],
  friendship: ['friend', 'bestie', 'bff', 'betrayal', 'ghosted', 'toxic'],
  family: ['parents', 'mom', 'dad', 'sibling', 'family', 'brother', 'sister'],
  health: [
    'health',
    'sick',
    'hospital',
    'doctor',
    'mental',
    'anxiety',
    'depression',
    'therapy'
  ],
  party: ['drunk', 'party', 'hangover', 'alcohol', 'bar', 'club', 'night'],
  gaming: ['game', 'gaming', 'gamer', 'stream', 'twitch', 'rank', 'esports'],
  cringe: ['cringe', 'embarrassing', 'awkward', 'shame', 'regret', 'stupid'],
  newyear: ['resolution', 'new year', 'january', 'goal', 'promise']
};
