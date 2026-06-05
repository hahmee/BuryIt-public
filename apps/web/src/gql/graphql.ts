/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  /** A date-time string at UTC, such as 2019-12-03T09:54:33Z, compliant with the date-time format. */
  DateTime: { input: string; output: string };
  /** A field whose value is a JSON Web Token (JWT): https://jwt.io/introduction. */
  JWT: { input: string; output: string };
};

export type AscendTombstoneInput = {
  /** 극복 이미지 URL (선택) */
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  /** 극복 스토리 (최대 500자, 선택) */
  story?: InputMaybe<Scalars['String']['input']>;
};

export type AscendedFilterInput = {
  /** 최소 Respect 수 (줌 레벨 필터용) */
  minRespectCount?: InputMaybe<Scalars['Int']['input']>;
};

/** 극복 묘비 정렬 필드 */
export type AscendedSortField = 'ASCENDED_AT' | 'RESPECT_COUNT';

export type AscendedSortInput = {
  field?: AscendedSortField;
};

export type Auth = {
  /** JWT access token */
  accessToken: Scalars['JWT']['output'];
  /** JWT refresh token */
  refreshToken: Scalars['JWT']['output'];
  user: User;
};

export type BoundsInput = {
  /** 북동쪽 좌표 */
  northEast: CoordinatesInput;
  /** 남서쪽 좌표 */
  southWest: CoordinatesInput;
};

/** 묘비 스타일 */
export type BurialStyle =
  | 'BURIAL_MOUND'
  | 'COFFIN'
  | 'DIA_DE_MUERTOS'
  | 'GHOST'
  | 'MUMMY'
  | 'SKY_LANTERN'
  | 'TOMBSTONE'
  | 'URN'
  | 'VIKING';

export type ChangePasswordInput = {
  newPassword: Scalars['String']['input'];
  oldPassword: Scalars['String']['input'];
};

export type CheckEmailResult = {
  /** Whether an account exists for this email */
  exists: Scalars['Boolean']['output'];
};

/** 도시별 묘비 집계 */
export type CityAggregation = {
  city: Scalars['String']['output'];
  count: Scalars['Int']['output'];
  country?: Maybe<Scalars['String']['output']>;
  lat: Scalars['Float']['output'];
  lng: Scalars['Float']['output'];
};

export type Comment = {
  /** @deprecated Use nickname instead */
  anonymousName: Scalars['String']['output'];
  /** Identifies the date and time when the object was created. */
  createdAt: Scalars['DateTime']['output'];
  /** 익명 아이콘 (lucide icon name) */
  icon: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  /** 글쓴이 여부 */
  isAuthor: Scalars['Boolean']['output'];
  /** 내가 쓴 댓글인지 */
  isOwner: Scalars['Boolean']['output'];
  message: Scalars['String']['output'];
  /** 익명 닉네임 (예: SilentStar) */
  nickname: Scalars['String']['output'];
  /** Identifies the date and time when the object was last updated. */
  updatedAt: Scalars['DateTime']['output'];
};

export type CommentConnection = {
  edges: Array<CommentEdge>;
  pageInfo: PageInfo;
};

export type CommentEdge = {
  cursor: Scalars['String']['output'];
  node: Comment;
};

/** 별자리 (승천한 묘비 그룹) */
export type Constellation = {
  /** 템플릿 이름 (예: "Orion") */
  baseName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  /** 표시 이름 (예: "Orion II") */
  name: Scalars['String']['output'];
  stars: Array<Star>;
  /** 별자리 내 모든 별의 respectCount 합 */
  totalRespects: Scalars['Int']['output'];
};

export type CoordinatesInput = {
  /** 위도 (-90 ~ 90) */
  lat: Scalars['Float']['input'];
  /** 경도 (-180 ~ 180) */
  lng: Scalars['Float']['input'];
};

/** 국가별 묘비 집계 */
export type CountryAggregation = {
  count: Scalars['Int']['output'];
  country: Scalars['String']['output'];
  lat: Scalars['Float']['output'];
  lng: Scalars['Float']['output'];
};

export type CreateCommentInput = {
  anonymousName?: InputMaybe<Scalars['String']['input']>;
  message: Scalars['String']['input'];
};

export type CreateReportInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  reason: ReportReason;
  tombstoneId: Scalars['String']['input'];
};

export type CreateTombstoneInput = {
  anonymousName?: InputMaybe<Scalars['String']['input']>;
  birthDate?: InputMaybe<Scalars['DateTime']['input']>;
  burialStyle: BurialStyle;
  /** 콘텐츠 카테고리 */
  category: TombstoneCategory;
  deathDate: Scalars['DateTime']['input'];
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  /** lucide icon name */
  icon?: InputMaybe<Scalars['String']['input']>;
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  /** 매장 위치 */
  location: LocationInput;
  story: Scalars['String']['input'];
  title: Scalars['String']['input'];
};

/** 구/읍/면/동 별 묘비 집계 */
export type DistrictAggregation = {
  city?: Maybe<Scalars['String']['output']>;
  count: Scalars['Int']['output'];
  country?: Maybe<Scalars['String']['output']>;
  district: Scalars['String']['output'];
  lat: Scalars['Float']['output'];
  lng: Scalars['Float']['output'];
};

/** 도시별 Hot Spot (최근 헌화 기준) */
export type HotCity = {
  /** 도시명 */
  city: Scalars['String']['output'];
  /** 국가명 */
  country?: Maybe<Scalars['String']['output']>;
  /** 대표 위도 */
  lat: Scalars['Float']['output'];
  /** 대표 경도 */
  lng: Scalars['Float']['output'];
  /** 기간 내 헌화 수 */
  recentRespects: Scalars['Int']['output'];
  /** 총 묘비 수 */
  tombstoneCount: Scalars['Int']['output'];
};

/** 국가별 Hot Spot (최근 헌화 기준) */
export type HotCountry = {
  /** 국가명 */
  country: Scalars['String']['output'];
  /** ISO 국가 코드 (KR, US 등) */
  countryCode?: Maybe<Scalars['String']['output']>;
  /** 대표 위도 */
  lat: Scalars['Float']['output'];
  /** 대표 경도 */
  lng: Scalars['Float']['output'];
  /** 기간 내 헌화 수 */
  recentRespects: Scalars['Int']['output'];
  /** 총 묘비 수 */
  tombstoneCount: Scalars['Int']['output'];
};

/** Hot Spots 기간 필터 */
export type HotPeriod = 'DAY' | 'THREE_DAYS' | 'WEEK';

/** 장소별 Hot Spot (최근 헌화 기준) */
export type HotPlace = {
  /** 도시명 */
  city?: Maybe<Scalars['String']['output']>;
  /** 국가명 */
  country?: Maybe<Scalars['String']['output']>;
  /** Place ID */
  id: Scalars['String']['output'];
  /** 위도 */
  lat: Scalars['Float']['output'];
  /** 경도 */
  lng: Scalars['Float']['output'];
  /** 장소명 */
  name: Scalars['String']['output'];
  /** 기간 내 헌화 수 */
  recentRespects: Scalars['Int']['output'];
  /** 총 묘비 수 */
  tombstoneCount: Scalars['Int']['output'];
};

export type Location = {
  address?: Maybe<Scalars['String']['output']>;
  city?: Maybe<Scalars['String']['output']>;
  continent?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  district?: Maybe<Scalars['String']['output']>;
  /** Google Places place_id */
  googlePlaceId?: Maybe<Scalars['String']['output']>;
  lat?: Maybe<Scalars['Float']['output']>;
  lng?: Maybe<Scalars['Float']['output']>;
  name: Scalars['String']['output'];
  /** POI 이름 */
  placeName?: Maybe<Scalars['String']['output']>;
  postcode?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
};

export type LocationInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  continent?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  district?: InputMaybe<Scalars['String']['input']>;
  /** Google Places place_id */
  googlePlaceId?: InputMaybe<Scalars['String']['input']>;
  /** 위도 (-90 ~ 90) */
  lat: Scalars['Float']['input'];
  /** 경도 (-180 ~ 180) */
  lng: Scalars['Float']['input'];
  name: Scalars['String']['input'];
  /** POI 이름 (스타벅스 강남점) */
  placeName?: InputMaybe<Scalars['String']['input']>;
  /** POI 영어 이름 (slug 생성용) */
  placeNameEn?: InputMaybe<Scalars['String']['input']>;
  /** 대표 장소 유형 */
  placePrimaryType?: InputMaybe<Scalars['String']['input']>;
  /** 장소 유형 배열 */
  placeTypes?: InputMaybe<Array<Scalars['String']['input']>>;
  postcode?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
};

export type LoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type Mutation = {
  ascendTombstone: Tombstone;
  changePassword: User;
  createComment: Comment;
  createTombstone: Tombstone;
  deleteComment: Scalars['Boolean']['output'];
  deleteTombstone: Scalars['Boolean']['output'];
  /** Ascension 이미지 업로드용 presigned URL 발급 */
  getAscensionUploadUrl: PresignedUploadUrl;
  /** 아바타 이미지 업로드용 presigned URL 발급 */
  getAvatarUploadUrl: PresignedUploadUrl;
  /** 묘비 이미지 업로드용 presigned URL 발급 */
  getTombstoneUploadUrl: PresignedUploadUrl;
  login: Auth;
  /** 미완성 별자리(3개 미만)의 별들을 완성된 별자리에 합치기 (마이그레이션용, Admin only) */
  mergeIncompleteConstellations: Scalars['Int']['output'];
  /** 기존 ascended 묘비들을 별자리에 배정 (마이그레이션용, Admin only) */
  migrateAscendedToConstellations: Scalars['Int']['output'];
  /** 별자리 baseName 마이그레이션 - 프론트엔드 템플릿과 일치하도록 업데이트 (Admin only) */
  migrateConstellationBaseNames: Scalars['Int']['output'];
  /** 모든 별 위치 재배치 (마이그레이션용) */
  migrateStarPositions: Scalars['Int']['output'];
  /** 별 슬롯 마이그레이션 - 기존 별들에 슬롯 인덱스 부여 및 위치 재계산 (Admin only) */
  migrateStarSlots: Scalars['Int']['output'];
  refreshToken: Token;
  /** Report a tombstone for violating community guidelines */
  reportTombstone: ReportResult;
  saveAiData: Tombstone;
  /** Send a magic link to the email address */
  sendMagicLink: SendMagicLinkResult;
  signup: Auth;
  socialLogin: Auth;
  toggleRespect: RespectResult;
  updateTombstone: Tombstone;
  updateUser: User;
  /** Verify magic link token and login/signup user */
  verifyMagicLink: Auth;
};

export type MutationAscendTombstoneArgs = {
  id: Scalars['String']['input'];
  input?: InputMaybe<AscendTombstoneInput>;
};

export type MutationChangePasswordArgs = {
  data: ChangePasswordInput;
};

export type MutationCreateCommentArgs = {
  input: CreateCommentInput;
  tombstoneId: Scalars['String']['input'];
};

export type MutationCreateTombstoneArgs = {
  input: CreateTombstoneInput;
};

export type MutationDeleteCommentArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteTombstoneArgs = {
  id: Scalars['String']['input'];
};

export type MutationDevLoginArgs = {
  email: Scalars['String']['input'];
};

export type MutationGetAscensionUploadUrlArgs = {
  contentType: Scalars['String']['input'];
  fileExtension: Scalars['String']['input'];
  fileSize?: InputMaybe<Scalars['Int']['input']>;
};

export type MutationGetAvatarUploadUrlArgs = {
  contentType: Scalars['String']['input'];
  fileExtension: Scalars['String']['input'];
  fileSize?: InputMaybe<Scalars['Int']['input']>;
};

export type MutationGetTombstoneUploadUrlArgs = {
  contentType: Scalars['String']['input'];
  fileExtension: Scalars['String']['input'];
  fileSize?: InputMaybe<Scalars['Int']['input']>;
};

export type MutationLoginArgs = {
  data: LoginInput;
};

export type MutationRefreshTokenArgs = {
  token: Scalars['JWT']['input'];
};

export type MutationReportTombstoneArgs = {
  input: CreateReportInput;
};

export type MutationSaveAiDataArgs = {
  aiComfortMessage: Scalars['String']['input'];
  similarCountSnapshot?: InputMaybe<Scalars['Int']['input']>;
  tombstoneId: Scalars['String']['input'];
};

export type MutationSendMagicLinkArgs = {
  email: Scalars['String']['input'];
};

export type MutationSignupArgs = {
  data: SignupInput;
};

export type MutationSocialLoginArgs = {
  input: SocialLoginInput;
};

export type MutationToggleRespectArgs = {
  tombstoneId: Scalars['String']['input'];
};

export type MutationUpdateTombstoneArgs = {
  id: Scalars['String']['input'];
  input: UpdateTombstoneInput;
};

export type MutationUpdateUserArgs = {
  data: UpdateUserInput;
};

export type MutationVerifyMagicLinkArgs = {
  token: Scalars['String']['input'];
};

export type MyTombstoneFilterInput = {
  isAscended?: InputMaybe<Scalars['Boolean']['input']>;
};

/** Near Me 장소 데이터 소스 */
export type NearbyPlaceSource = 'COUNTRY' | 'GLOBAL' | 'NEARBY';

export type NearbyPopularPlacesResult = {
  /** 인기 장소 목록 */
  places: Array<Place>;
  /** 데이터 소스 (nearby/country/global) */
  source: NearbyPlaceSource;
};

export type PageInfo = {
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  startCursor?: Maybe<Scalars['String']['output']>;
};

export type Place = {
  /** 전체 주소 */
  address?: Maybe<Scalars['String']['output']>;
  /** 별로 승천한 묘비 수 */
  ascendedCount: Scalars['Int']['output'];
  /** 묻혀있는 묘비 수 (isAscended: false) */
  buriedCount: Scalars['Int']['output'];
  /** 시/군 */
  city?: Maybe<Scalars['String']['output']>;
  /** 국가 */
  country?: Maybe<Scalars['String']['output']>;
  /** Identifies the date and time when the object was created. */
  createdAt: Scalars['DateTime']['output'];
  /** 구/동 */
  district?: Maybe<Scalars['String']['output']>;
  /** Google Places place_id */
  googlePlaceId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  latitude: Scalars['Float']['output'];
  longitude: Scalars['Float']['output'];
  /** 장소 이름 */
  name: Scalars['String']['output'];
  /** 영어 이름 */
  nameEn?: Maybe<Scalars['String']['output']>;
  /** 우편번호 */
  postcode?: Maybe<Scalars['String']['output']>;
  /** 대표 유형 */
  primaryType?: Maybe<Scalars['String']['output']>;
  /** URL-friendly slug (예: n-seoul-tower) */
  slug: Scalars['String']['output'];
  /** 도/주 */
  state?: Maybe<Scalars['String']['output']>;
  /** 오늘 추가된 묘비 수 */
  todayBuriedCount: Scalars['Int']['output'];
  /** 묘비 수 */
  tombstoneCount: Scalars['Int']['output'];
  /** 이 장소의 Tombstone 목록 */
  tombstones: TombstoneConnection;
  /** 총 Respect 수 */
  totalRespects: Scalars['Int']['output'];
  /** 이 장소의 트렌딩 해시태그 */
  trendingHashtags: Array<TrendingHashtag>;
  /** 장소 유형 배열 */
  types: Array<Scalars['String']['output']>;
  /** Identifies the date and time when the object was last updated. */
  updatedAt: Scalars['DateTime']['output'];
};

export type PlaceTombstonesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: Scalars['Int']['input'];
  sort?: InputMaybe<TombstoneSortInput>;
};

export type PlaceTrendingHashtagsArgs = {
  limit?: Scalars['Int']['input'];
};

export type PlaceConnection = {
  edges: Array<PlaceEdge>;
  pageInfo: PageInfo;
  totalCount: Scalars['Int']['output'];
};

export type PlaceEdge = {
  cursor: Scalars['String']['output'];
  node: Place;
};

export type PlaceFilterInput = {
  /** 도시 필터 */
  city?: InputMaybe<Scalars['String']['input']>;
  /** 국가 필터 */
  country?: InputMaybe<Scalars['String']['input']>;
  /** 대표 유형 필터 */
  primaryType?: InputMaybe<Scalars['String']['input']>;
  /** 검색어 (장소 이름) */
  search?: InputMaybe<Scalars['String']['input']>;
  /** 장소 유형 필터 (types 배열에 하나라도 포함되면 매칭) */
  types?: InputMaybe<Array<Scalars['String']['input']>>;
};

/** 정렬 방향 */
export type PlaceSortDirection = 'ASC' | 'DESC';

/** Place 정렬 필드 */
export type PlaceSortField =
  | 'CREATED_AT'
  | 'TOMBSTONE_COUNT'
  | 'TOTAL_RESPECTS';

export type PlaceSortInput = {
  direction?: PlaceSortDirection;
  field?: PlaceSortField;
};

export type PresignedUploadUrl = {
  /** 파일 키 (삭제 시 사용) */
  key: Scalars['String']['output'];
  /** 업로드 완료 후 공개 URL */
  publicUrl: Scalars['String']['output'];
  /** 파일 업로드용 presigned URL */
  uploadUrl: Scalars['String']['output'];
};

export type Query = {
  ascendedTombstones: TombstoneConnection;
  /** Check if email exists */
  checkEmail: CheckEmailResult;
  comments: CommentConnection;
  /** 별자리 목록 조회 - 승천한 묘비들을 계절별로 그룹화하여 반환 */
  constellations: Array<Constellation>;
  /** 사용 가능한 해시태그 카테고리 목록 */
  hashtagCategories: Array<Scalars['String']['output']>;
  hello: Scalars['String']['output'];
  helloWorld: Scalars['String']['output'];
  /** 도시별 Hot Spots (줌 6-9) - 최근 헌화 수 기준 */
  hotCities: Array<HotCity>;
  /** 국가별 Hot Spots (줌 1-5) - 최근 헌화 수 기준 */
  hotCountries: Array<HotCountry>;
  /** 장소별 Hot Spots (줌 10+) - 최근 헌화 수 기준 */
  hotPlaces: Array<HotPlace>;
  /** 뷰포트 내 인기 장소 (Hot in View) */
  hotPlacesByBounds: Array<Place>;
  /** 최근 1시간 내 가장 인기 있는 묘비 (전역, 필터 무관) */
  hotTombstones: Array<Tombstone>;
  /** 뷰포트 내 인기 묘비 (Hot in View용) */
  hotTombstonesByBounds: Array<Tombstone>;
  me: User;
  myStats: UserStats;
  myTombstones: TombstoneConnection;
  /** Near Me 인기 장소 (5km 내 → 같은 나라 → 전체 fallback) */
  nearbyPopularPlaces: NearbyPopularPlacesResult;
  ping: Scalars['String']['output'];
  /** 단일 Place 조회 */
  place?: Maybe<Place>;
  /** Google placeId로 Place 조회 */
  placeByGoogleId?: Maybe<Place>;
  /** slug로 Place 조회 */
  placeBySlug?: Maybe<Place>;
  /** Place 목록 */
  places: PlaceConnection;
  /** 인기 POI TOP N (지역/행정구역 제외, Place 페이지용) */
  popularPOIs: Array<Place>;
  /** 인기 장소 TOP N */
  popularPlaces: Array<Place>;
  previewComments: Array<Comment>;
  /** 관련 게시물 추천 (로그인: Respect 기반 + 해시태그, 비로그인: 해시태그/스타일) */
  relatedTombstones: Array<Tombstone>;
  /** 통합 검색 (해시태그 + 묘비) */
  search: SearchResult;
  searchHashtags: Array<Scalars['String']['output']>;
  similarTombstones: SimilarTombstonesResult;
  /** 단일 별 조회 */
  star?: Maybe<Star>;
  /** 모든 별 조회 (승천한 묘비들) - 개별 별 목록 */
  stars: Array<Star>;
  /** 오늘 통계 (묘비 수, Respect 수) */
  todayStats: TodayStats;
  tombstone?: Maybe<Tombstone>;
  /** 도시별 묘비 수 (줌 5-8) */
  tombstoneCountByCity: Array<CityAggregation>;
  /** 국가별 묘비 수 (줌 1-4) */
  tombstoneCountByCountry: Array<CountryAggregation>;
  /** 구/읍/면/동 별 묘비 수 (줌 9-12) */
  tombstoneCountByDistrict: Array<DistrictAggregation>;
  /** 지도 마커용 전역 경량 데이터 (Airbnb 스타일, 기본 5000개) */
  tombstoneMarkers: Array<TombstoneMarker>;
  tombstones: TombstoneConnection;
  tombstonesByLocation: Array<Tombstone>;
  trendingHashtags: Array<TrendingHashtag>;
  /** 카테고리별 트렌딩 해시태그 */
  trendingHashtagsByCategory: Array<TrendingHashtag>;
  /** 특정 국가의 트렌딩 해시태그 */
  trendingHashtagsByCountry: Array<TrendingHashtag>;
  /** 트렌딩 해시태그가 달린 인기 묘비 */
  trendingTombstones: Array<TrendingTombstone>;
};

export type QueryAscendedTombstonesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<AscendedFilterInput>;
  first?: Scalars['Int']['input'];
  sort?: InputMaybe<AscendedSortInput>;
};

export type QueryCheckEmailArgs = {
  email: Scalars['String']['input'];
};

export type QueryCommentsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: Scalars['Int']['input'];
  tombstoneId: Scalars['String']['input'];
};

export type QueryHelloArgs = {
  name: Scalars['String']['input'];
};

export type QueryHotCitiesArgs = {
  limit?: Scalars['Int']['input'];
  period?: HotPeriod;
};

export type QueryHotCountriesArgs = {
  limit?: Scalars['Int']['input'];
  period?: HotPeriod;
};

export type QueryHotPlacesArgs = {
  limit?: Scalars['Int']['input'];
  period?: HotPeriod;
};

export type QueryHotPlacesByBoundsArgs = {
  bounds: BoundsInput;
  limit?: Scalars['Int']['input'];
};

export type QueryHotTombstonesArgs = {
  limit?: Scalars['Int']['input'];
};

export type QueryHotTombstonesByBoundsArgs = {
  bounds: BoundsInput;
  limit?: Scalars['Int']['input'];
};

export type QueryMyTombstonesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<MyTombstoneFilterInput>;
  first?: Scalars['Int']['input'];
};

export type QueryNearbyPopularPlacesArgs = {
  country?: InputMaybe<Scalars['String']['input']>;
  lat: Scalars['Float']['input'];
  limit?: Scalars['Int']['input'];
  lng: Scalars['Float']['input'];
};

export type QueryPlaceArgs = {
  id: Scalars['String']['input'];
};

export type QueryPlaceByGoogleIdArgs = {
  googlePlaceId: Scalars['String']['input'];
};

export type QueryPlaceBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryPlacesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<PlaceFilterInput>;
  first?: Scalars['Int']['input'];
  sort?: InputMaybe<PlaceSortInput>;
};

export type QueryPopularPoIsArgs = {
  filter?: InputMaybe<PlaceFilterInput>;
  limit?: Scalars['Int']['input'];
};

export type QueryPopularPlacesArgs = {
  filter?: InputMaybe<PlaceFilterInput>;
  limit?: Scalars['Int']['input'];
};

export type QueryPreviewCommentsArgs = {
  limit?: Scalars['Int']['input'];
  tombstoneId: Scalars['String']['input'];
};

export type QueryRelatedTombstonesArgs = {
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  tombstoneId: Scalars['String']['input'];
};

export type QuerySearchArgs = {
  hashtagLimit?: Scalars['Int']['input'];
  query: Scalars['String']['input'];
  tombstoneLimit?: Scalars['Int']['input'];
};

export type QuerySearchHashtagsArgs = {
  limit?: Scalars['Int']['input'];
  query: Scalars['String']['input'];
};

export type QuerySimilarTombstonesArgs = {
  limit?: Scalars['Int']['input'];
  tombstoneId: Scalars['String']['input'];
};

export type QueryStarArgs = {
  id: Scalars['ID']['input'];
};

export type QueryTombstoneArgs = {
  id: Scalars['String']['input'];
};

export type QueryTombstoneCountByCityArgs = {
  bounds?: InputMaybe<BoundsInput>;
};

export type QueryTombstoneCountByDistrictArgs = {
  bounds?: InputMaybe<BoundsInput>;
};

export type QueryTombstoneMarkersArgs = {
  limit?: Scalars['Int']['input'];
};

export type QueryTombstonesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<TombstoneFilterInput>;
  first?: Scalars['Int']['input'];
  sort?: InputMaybe<TombstoneSortInput>;
};

export type QueryTombstonesByLocationArgs = {
  bounds: BoundsInput;
  limit?: Scalars['Int']['input'];
};

export type QueryTrendingHashtagsArgs = {
  limit?: Scalars['Int']['input'];
};

export type QueryTrendingHashtagsByCategoryArgs = {
  category: Scalars['String']['input'];
  limit?: Scalars['Int']['input'];
};

export type QueryTrendingHashtagsByCountryArgs = {
  country: Scalars['String']['input'];
  limit?: Scalars['Int']['input'];
};

export type QueryTrendingTombstonesArgs = {
  limit?: Scalars['Int']['input'];
};

/** Reason for reporting content */
export type ReportReason =
  | 'FALSE_INFO'
  | 'HARASSMENT'
  | 'INAPPROPRIATE'
  | 'OTHER'
  | 'PRIVACY'
  | 'SPAM';

export type ReportResult = {
  message?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type RespectResult = {
  hasRespected: Scalars['Boolean']['output'];
  respectCount: Scalars['Int']['output'];
  tombstoneId: Scalars['String']['output'];
};

/** User role */
export type Role = 'ADMIN' | 'USER';

/** 통합 검색 결과 */
export type SearchResult = {
  /** 검색된 해시태그 목록 */
  hashtags: Array<SearchedHashtag>;
  /** 검색된 묘비 목록 */
  tombstones: Array<SearchedTombstone>;
};

/** 검색된 해시태그 */
export type SearchedHashtag = {
  /** 해시태그 이름 */
  tag: Scalars['String']['output'];
  /** 사용 횟수 */
  usageCount: Scalars['Int']['output'];
};

/** 검색된 묘비 */
export type SearchedTombstone = {
  anonymousName: Scalars['String']['output'];
  burialStyle: Scalars['String']['output'];
  hashtags: Array<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  respectCount: Scalars['Int']['output'];
  story: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type SendMagicLinkResult = {
  success: Scalars['Boolean']['output'];
};

export type SignupInput = {
  /** 프로필 이미지 URL (비우면 랜덤 생성) */
  avatarUrl?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
  /** 공개 닉네임 (비우면 랜덤 생성) */
  nickname?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
};

export type SimilarTombstone = {
  id: Scalars['String']['output'];
  respectCount: Scalars['Int']['output'];
  similarity: Scalars['Float']['output'];
  story: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type SimilarTombstonesResult = {
  similarCount: Scalars['Int']['output'];
  tombstones: Array<SimilarTombstone>;
};

export type SocialLoginInput = {
  accessToken: Scalars['String']['input'];
  provider: SocialProvider;
};

export type SocialProvider = 'APPLE' | 'GITHUB' | 'GOOGLE';

/** 정렬 방향 */
export type SortDirection = 'ASC' | 'DESC';

/** 별 (승천한 묘비) */
export type Star = {
  anonymousName?: Maybe<Scalars['String']['output']>;
  ascendedAt: Scalars['DateTime']['output'];
  ascensionStory?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  hashtags?: Maybe<Array<Scalars['String']['output']>>;
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  /** 요청자 본인 소유 여부 */
  isOwner?: Maybe<Scalars['Boolean']['output']>;
  /** 묘비 위치 위도 */
  lat?: Maybe<Scalars['Float']['output']>;
  /** 묘비 위치 경도 */
  lng?: Maybe<Scalars['Float']['output']>;
  /** 위치 이름 */
  locationName?: Maybe<Scalars['String']['output']>;
  respectCount: Scalars['Int']['output'];
  /** 위도 방향 좌표 (0 ~ π) */
  starPhi: Scalars['Float']['output'];
  /** 별자리 내 슬롯 인덱스 (0~6) */
  starSlot?: Maybe<Scalars['Int']['output']>;
  /** 경도 방향 좌표 (0 ~ 2π) */
  starTheta: Scalars['Float']['output'];
  story?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
};

export type Subscription = {
  /** 묘비가 승천(Ascend)될 때 실시간 알림 */
  tombstoneAscended: Tombstone;
  /** 새 묘비가 생성될 때 실시간 알림 */
  tombstoneCreated: Tombstone;
};

/** 오늘 통계 */
export type TodayStats = {
  /** 오늘 생성된 묘비 수 */
  burialCount: Scalars['Int']['output'];
  /** 오늘 Respect 수 */
  respectCount: Scalars['Int']['output'];
};

export type Token = {
  /** JWT access token */
  accessToken: Scalars['JWT']['output'];
  /** JWT refresh token */
  refreshToken: Scalars['JWT']['output'];
};

export type Tombstone = {
  /** AI가 생성한 위로 메시지 */
  aiComfortMessage?: Maybe<Scalars['String']['output']>;
  anonymousName: Scalars['String']['output'];
  ascendedAt?: Maybe<Scalars['DateTime']['output']>;
  /** 극복 이미지 URL */
  ascensionImageUrl?: Maybe<Scalars['String']['output']>;
  /** 극복 스토리 (최대 300자) */
  ascensionStory?: Maybe<Scalars['String']['output']>;
  /** 작성자 프로필 이미지 URL */
  avatarUrl?: Maybe<Scalars['String']['output']>;
  birthDate?: Maybe<Scalars['DateTime']['output']>;
  burialStyle: BurialStyle;
  /** 콘텐츠 카테고리 */
  category?: Maybe<TombstoneCategory>;
  commentCount: Scalars['Int']['output'];
  /** Identifies the date and time when the object was created. */
  createdAt: Scalars['DateTime']['output'];
  deathDate: Scalars['DateTime']['output'];
  /** Google Places place_id */
  googlePlaceId?: Maybe<Scalars['String']['output']>;
  hasRespected: Scalars['Boolean']['output'];
  hashtags: Array<Scalars['String']['output']>;
  /** lucide icon name */
  icon: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  isAscended: Scalars['Boolean']['output'];
  isOwner: Scalars['Boolean']['output'];
  location?: Maybe<Location>;
  /** 연결된 Place (POI) */
  place?: Maybe<Place>;
  /** POI 이름 */
  placeName?: Maybe<Scalars['String']['output']>;
  /** 대표 장소 유형 (denormalized) */
  placePrimaryType?: Maybe<Scalars['String']['output']>;
  /** 장소 유형 배열 (denormalized) */
  placeTypes: Array<Scalars['String']['output']>;
  respectCount: Scalars['Int']['output'];
  /** 매장 시점의 비슷한 묘비 수 */
  similarCountSnapshot?: Maybe<Scalars['Int']['output']>;
  story: Scalars['String']['output'];
  title: Scalars['String']['output'];
  /** Identifies the date and time when the object was last updated. */
  updatedAt: Scalars['DateTime']['output'];
};

/** 묘비 카테고리 */
export type TombstoneCategory =
  | 'CRINGE'
  | 'DREAMS'
  | 'FAILURES'
  | 'LOSS'
  | 'OLD_ME'
  | 'OTHER'
  | 'REGRETS'
  | 'RELATIONSHIPS'
  | 'SECRETS';

export type TombstoneConnection = {
  edges: Array<TombstoneEdge>;
  pageInfo: PageInfo;
  totalCount: Scalars['Int']['output'];
};

export type TombstoneEdge = {
  cursor: Scalars['String']['output'];
  node: Tombstone;
};

export type TombstoneFilterInput = {
  /** 지도 뷰포트 bounds 필터 (Airbnb 스타일) */
  bounds?: InputMaybe<BoundsInput>;
  /** 카테고리 필터 */
  category?: InputMaybe<Scalars['String']['input']>;
  /** 국가 필터 */
  country?: InputMaybe<Scalars['String']['input']>;
  /** 해시태그 필터 */
  hashtag?: InputMaybe<Scalars['String']['input']>;
  /** 극복 여부 필터 */
  isAscended?: InputMaybe<Scalars['Boolean']['input']>;
  /** 장소 ID 필터 (특정 장소에 묻힌 묘비만) */
  placeId?: InputMaybe<Scalars['String']['input']>;
  /** 검색어 (제목, 스토리에서 검색) */
  search?: InputMaybe<Scalars['String']['input']>;
};

/** 지도 마커용 경량 묘비 데이터 */
export type TombstoneMarker = {
  burialStyle: BurialStyle;
  /** 생성일 (시간 필터용) */
  createdAt: Scalars['DateTime']['output'];
  /** 해시태그 (필터용) */
  hashtags: Array<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  isAscended: Scalars['Boolean']['output'];
  lat: Scalars['Float']['output'];
  lng: Scalars['Float']['output'];
  /** 대표 장소 유형 */
  placePrimaryType?: Maybe<Scalars['String']['output']>;
  /** 장소 유형 (카테고리 필터용) */
  placeTypes: Array<Scalars['String']['output']>;
  respectCount: Scalars['Int']['output'];
};

/** 묘비 정렬 필드 */
export type TombstoneSortField =
  | 'CREATED_AT'
  | 'HOT'
  | 'RANDOM'
  | 'RESPECT_COUNT'
  | 'RISING';

export type TombstoneSortInput = {
  direction?: SortDirection;
  field?: TombstoneSortField;
};

export type TrendingHashtag = {
  count: Scalars['Int']['output'];
  tag: Scalars['String']['output'];
};

export type TrendingTombstone = {
  anonymousName: Scalars['String']['output'];
  burialStyle: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  hashtags: Array<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  respectCount: Scalars['Int']['output'];
  story: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type UpdateLocationInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  continent?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  district?: InputMaybe<Scalars['String']['input']>;
  /** Google Places place_id */
  googlePlaceId?: InputMaybe<Scalars['String']['input']>;
  /** 위도 (-90 ~ 90) */
  lat: Scalars['Float']['input'];
  /** 경도 (-180 ~ 180) */
  lng: Scalars['Float']['input'];
  name: Scalars['String']['input'];
  /** POI 이름 (스타벅스 강남점) */
  placeName?: InputMaybe<Scalars['String']['input']>;
  postcode?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateTombstoneInput = {
  birthDate?: InputMaybe<Scalars['DateTime']['input']>;
  burialStyle?: InputMaybe<BurialStyle>;
  /** 콘텐츠 카테고리 */
  category?: InputMaybe<TombstoneCategory>;
  deathDate?: InputMaybe<Scalars['DateTime']['input']>;
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<UpdateLocationInput>;
  story?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateUserInput = {
  avatarUrl?: InputMaybe<Scalars['String']['input']>;
  nickname?: InputMaybe<Scalars['String']['input']>;
  onboardingCompleted?: InputMaybe<Scalars['Boolean']['input']>;
};

export type User = {
  avatarUrl?: Maybe<Scalars['String']['output']>;
  /** Identifies the date and time when the object was created. */
  createdAt: Scalars['DateTime']['output'];
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
  onboardingCompleted: Scalars['Boolean']['output'];
  role: Role;
  /** Identifies the date and time when the object was last updated. */
  updatedAt: Scalars['DateTime']['output'];
};

export type UserStats = {
  ascendedCount: Scalars['Int']['output'];
  buriedCount: Scalars['Int']['output'];
  totalRespects: Scalars['Int']['output'];
};

export type TrendingHashtagsQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;

export type TrendingHashtagsQuery = {
  trendingHashtags: Array<{ tag: string; count: number }>;
};

export type CreateTombstoneMutationVariables = Exact<{
  input: CreateTombstoneInput;
}>;

export type CreateTombstoneMutation = {
  createTombstone: {
    id: string;
    title: string;
    story: string;
    deathDate: string;
    burialStyle: BurialStyle;
    anonymousName: string;
    hashtags: Array<string>;
    isAscended: boolean;
    respectCount: number;
    commentCount: number;
    createdAt: string;
    location?: {
      name: string;
      lat?: number | null;
      lng?: number | null;
      continent?: string | null;
      country?: string | null;
      state?: string | null;
      city?: string | null;
      district?: string | null;
      postcode?: string | null;
      address?: string | null;
      googlePlaceId?: string | null;
      placeName?: string | null;
    } | null;
  };
};

export type UpdateTombstoneMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateTombstoneInput;
}>;

export type UpdateTombstoneMutation = {
  updateTombstone: {
    id: string;
    title: string;
    story: string;
    hashtags: Array<string>;
    imageUrl?: string | null;
    updatedAt: string;
    location?: {
      name: string;
      lat?: number | null;
      lng?: number | null;
      continent?: string | null;
      country?: string | null;
      state?: string | null;
      city?: string | null;
      district?: string | null;
      postcode?: string | null;
      address?: string | null;
      googlePlaceId?: string | null;
      placeName?: string | null;
    } | null;
  };
};

export type DeleteTombstoneMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteTombstoneMutation = { deleteTombstone: boolean };

export type AscendTombstoneMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: AscendTombstoneInput;
}>;

export type AscendTombstoneMutation = {
  ascendTombstone: {
    id: string;
    isAscended: boolean;
    ascensionStory?: string | null;
    ascensionImageUrl?: string | null;
    ascendedAt?: string | null;
  };
};

export type SaveAiDataMutationVariables = Exact<{
  tombstoneId: Scalars['String']['input'];
  aiComfortMessage: Scalars['String']['input'];
  similarCountSnapshot?: InputMaybe<Scalars['Int']['input']>;
}>;

export type SaveAiDataMutation = {
  saveAiData: {
    id: string;
    aiComfortMessage?: string | null;
    similarCountSnapshot?: number | null;
  };
};

export type SearchHashtagsQueryVariables = Exact<{
  query: Scalars['String']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;

export type SearchHashtagsQuery = { searchHashtags: Array<string> };

export type TombstoneQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type TombstoneQuery = {
  tombstone?: {
    id: string;
    title: string;
    story: string;
    deathDate: string;
    birthDate?: string | null;
    burialStyle: BurialStyle;
    category?: TombstoneCategory | null;
    anonymousName: string;
    hashtags: Array<string>;
    imageUrl?: string | null;
    isAscended: boolean;
    ascensionStory?: string | null;
    ascendedAt?: string | null;
    respectCount: number;
    commentCount: number;
    createdAt: string;
    isOwner: boolean;
    aiComfortMessage?: string | null;
    similarCountSnapshot?: number | null;
    location?: {
      name: string;
      lat?: number | null;
      lng?: number | null;
      continent?: string | null;
      country?: string | null;
      state?: string | null;
      city?: string | null;
      district?: string | null;
      postcode?: string | null;
      address?: string | null;
    } | null;
  } | null;
};

export type SimilarExperiencesCountQueryVariables = Exact<{
  tombstoneId: Scalars['String']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;

export type SimilarExperiencesCountQuery = {
  similarTombstones: {
    similarCount: number;
    tombstones: Array<{ id: string; title: string; similarity: number }>;
  };
};

export type MyTombstonesQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  filter?: InputMaybe<MyTombstoneFilterInput>;
}>;

export type MyTombstonesQuery = {
  myTombstones: {
    totalCount: number;
    pageInfo: { hasNextPage: boolean; endCursor?: string | null };
    edges: Array<{
      cursor: string;
      node: {
        id: string;
        title: string;
        story: string;
        deathDate: string;
        burialStyle: BurialStyle;
        hashtags: Array<string>;
        imageUrl?: string | null;
        isAscended: boolean;
        ascensionStory?: string | null;
        ascensionImageUrl?: string | null;
        ascendedAt?: string | null;
        respectCount: number;
        commentCount: number;
        createdAt: string;
        category?: TombstoneCategory | null;
        location?: { lat?: number | null; lng?: number | null } | null;
      };
    }>;
  };
};

export type AscendedTombstonesQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
  sort?: InputMaybe<AscendedSortInput>;
  filter?: InputMaybe<AscendedFilterInput>;
}>;

export type AscendedTombstonesQuery = {
  ascendedTombstones: {
    totalCount: number;
    pageInfo: { hasNextPage: boolean; endCursor?: string | null };
    edges: Array<{
      cursor: string;
      node: {
        id: string;
        title: string;
        story: string;
        deathDate: string;
        burialStyle: BurialStyle;
        anonymousName: string;
        hashtags: Array<string>;
        respectCount: number;
        commentCount: number;
        isAscended: boolean;
        ascensionStory?: string | null;
        ascensionImageUrl?: string | null;
        ascendedAt?: string | null;
        imageUrl?: string | null;
        createdAt: string;
        category?: TombstoneCategory | null;
        isOwner: boolean;
        location?: { lat?: number | null; lng?: number | null } | null;
      };
    }>;
  };
};

export type PlaceDetailForPanelQueryVariables = Exact<{
  slug: Scalars['String']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
  sort?: InputMaybe<TombstoneSortInput>;
}>;

export type PlaceDetailForPanelQuery = {
  placeBySlug?: {
    id: string;
    name: string;
    city?: string | null;
    country?: string | null;
    primaryType?: string | null;
    tombstoneCount: number;
    totalRespects: number;
    todayBuriedCount: number;
    trendingHashtags: Array<{ tag: string; count: number }>;
    tombstones: {
      edges: Array<{
        cursor: string;
        node: {
          id: string;
          title: string;
          story: string;
          category?: TombstoneCategory | null;
          hashtags: Array<string>;
          respectCount: number;
          createdAt: string;
          isAscended: boolean;
          anonymousName: string;
          location?: {
            name: string;
            city?: string | null;
            country?: string | null;
          } | null;
        };
      }>;
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
    };
  } | null;
};

export type ConstellationsQueryVariables = Exact<{ [key: string]: never }>;

export type ConstellationsQuery = {
  constellations: Array<{
    id: string;
    name: string;
    baseName: string;
    totalRespects: number;
    stars: Array<{
      id: string;
      title: string;
      category?: string | null;
      respectCount: number;
      isOwner?: boolean | null;
      ascendedAt: string;
      starTheta: number;
      starPhi: number;
      starSlot?: number | null;
      story?: string | null;
      ascensionStory?: string | null;
      anonymousName?: string | null;
      hashtags?: Array<string> | null;
      imageUrl?: string | null;
      locationName?: string | null;
      lat?: number | null;
      lng?: number | null;
    }>;
  }>;
};

export type PlaceBySlugQueryVariables = Exact<{
  slug: Scalars['String']['input'];
  sort?: InputMaybe<TombstoneSortInput>;
}>;

export type PlaceBySlugQuery = {
  placeBySlug?: {
    id: string;
    googlePlaceId: string;
    name: string;
    slug: string;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    latitude: number;
    longitude: number;
    tombstoneCount: number;
    totalRespects: number;
    todayBuriedCount: number;
    primaryType?: string | null;
    trendingHashtags: Array<{ tag: string; count: number }>;
    tombstones: {
      totalCount: number;
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{
        cursor: string;
        node: {
          id: string;
          title: string;
          story: string;
          deathDate: string;
          burialStyle: BurialStyle;
          category?: TombstoneCategory | null;
          anonymousName: string;
          hashtags: Array<string>;
          respectCount: number;
          commentCount: number;
          hasRespected: boolean;
          isAscended: boolean;
          imageUrl?: string | null;
          createdAt: string;
          location?: {
            name: string;
            city?: string | null;
            country?: string | null;
            lat?: number | null;
            lng?: number | null;
          } | null;
        };
      }>;
    };
  } | null;
};

export type PlaceStatsByGoogleIdQueryVariables = Exact<{
  googlePlaceId: Scalars['String']['input'];
}>;

export type PlaceStatsByGoogleIdQuery = {
  placeByGoogleId?: {
    id: string;
    googlePlaceId: string;
    name: string;
    slug: string;
    city?: string | null;
    primaryType?: string | null;
    tombstoneCount: number;
    totalRespects: number;
    todayBuriedCount: number;
    trendingHashtags: Array<{ tag: string; count: number }>;
  } | null;
};

export type PlaceByGoogleIdQueryVariables = Exact<{
  googlePlaceId: Scalars['String']['input'];
}>;

export type PlaceByGoogleIdQuery = {
  placeByGoogleId?: {
    id: string;
    googlePlaceId: string;
    name: string;
    slug: string;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    latitude: number;
    longitude: number;
    primaryType?: string | null;
    tombstoneCount: number;
    totalRespects: number;
    todayBuriedCount: number;
    trendingHashtags: Array<{ tag: string; count: number }>;
    tombstones: {
      totalCount: number;
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{
        cursor: string;
        node: {
          id: string;
          title: string;
          story: string;
          deathDate: string;
          burialStyle: BurialStyle;
          anonymousName: string;
          hashtags: Array<string>;
          respectCount: number;
          commentCount: number;
          hasRespected: boolean;
          isAscended: boolean;
          imageUrl?: string | null;
          createdAt: string;
          location?: {
            name: string;
            city?: string | null;
            country?: string | null;
            lat?: number | null;
            lng?: number | null;
          } | null;
        };
      }>;
    };
  } | null;
};

export type PlaceQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type PlaceQuery = {
  place?: {
    id: string;
    googlePlaceId: string;
    name: string;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    latitude: number;
    longitude: number;
    tombstoneCount: number;
    totalRespects: number;
    trendingHashtags: Array<{ tag: string; count: number }>;
    tombstones: {
      totalCount: number;
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{
        cursor: string;
        node: {
          id: string;
          title: string;
          story: string;
          deathDate: string;
          burialStyle: BurialStyle;
          anonymousName: string;
          hashtags: Array<string>;
          respectCount: number;
          commentCount: number;
          hasRespected: boolean;
          isAscended: boolean;
          imageUrl?: string | null;
          createdAt: string;
          location?: {
            name: string;
            city?: string | null;
            country?: string | null;
            lat?: number | null;
            lng?: number | null;
          } | null;
        };
      }>;
    };
  } | null;
};

export type PopularPlacesQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
  filter?: InputMaybe<PlaceFilterInput>;
}>;

export type PopularPlacesQuery = {
  popularPlaces: Array<{
    id: string;
    googlePlaceId: string;
    name: string;
    slug: string;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    latitude: number;
    longitude: number;
    tombstoneCount: number;
    totalRespects: number;
    primaryType?: string | null;
    types: Array<string>;
  }>;
};

export type PopularPoIsQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
  filter?: InputMaybe<PlaceFilterInput>;
}>;

export type PopularPoIsQuery = {
  popularPOIs: Array<{
    id: string;
    googlePlaceId: string;
    name: string;
    slug: string;
    city?: string | null;
    country?: string | null;
    latitude: number;
    longitude: number;
    tombstoneCount: number;
    totalRespects: number;
    primaryType?: string | null;
    trendingHashtags: Array<{ tag: string; count: number }>;
    tombstones: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          story: string;
          category?: TombstoneCategory | null;
        };
      }>;
    };
  }>;
};

export type PlacesQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<PlaceFilterInput>;
  sort?: InputMaybe<PlaceSortInput>;
}>;

export type PlacesQuery = {
  places: {
    totalCount: number;
    pageInfo: { hasNextPage: boolean; endCursor?: string | null };
    edges: Array<{
      cursor: string;
      node: {
        id: string;
        googlePlaceId: string;
        name: string;
        slug: string;
        address?: string | null;
        city?: string | null;
        country?: string | null;
        latitude: number;
        longitude: number;
        tombstoneCount: number;
        totalRespects: number;
      };
    }>;
  };
};

export type PlaceBySlugPaginatedQueryVariables = Exact<{
  slug: Scalars['String']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
  sort?: InputMaybe<TombstoneSortInput>;
}>;

export type PlaceBySlugPaginatedQuery = {
  placeBySlug?: {
    id: string;
    name: string;
    slug: string;
    city?: string | null;
    country?: string | null;
    primaryType?: string | null;
    tombstoneCount: number;
    totalRespects: number;
    todayBuriedCount: number;
    trendingHashtags: Array<{ tag: string; count: number }>;
    tombstones: {
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{
        cursor: string;
        node: {
          id: string;
          title: string;
          story: string;
          category?: TombstoneCategory | null;
          anonymousName: string;
          hashtags: Array<string>;
          respectCount: number;
          createdAt: string;
          isAscended: boolean;
          location?: {
            name: string;
            city?: string | null;
            country?: string | null;
          } | null;
        };
      }>;
    };
  } | null;
};

export type PlaceTombstonesQueryVariables = Exact<{
  googlePlaceId: Scalars['String']['input'];
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
  sort?: InputMaybe<TombstoneSortInput>;
}>;

export type PlaceTombstonesQuery = {
  placeByGoogleId?: {
    tombstones: {
      totalCount: number;
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{
        cursor: string;
        node: {
          id: string;
          title: string;
          story: string;
          deathDate: string;
          burialStyle: BurialStyle;
          category?: TombstoneCategory | null;
          anonymousName: string;
          hashtags: Array<string>;
          respectCount: number;
          commentCount: number;
          hasRespected: boolean;
          isAscended: boolean;
          imageUrl?: string | null;
          createdAt: string;
          location?: {
            name: string;
            city?: string | null;
            country?: string | null;
            lat?: number | null;
            lng?: number | null;
          } | null;
        };
      }>;
    };
  } | null;
};

export type ToggleRespectMutationVariables = Exact<{
  tombstoneId: Scalars['String']['input'];
}>;

export type ToggleRespectMutation = {
  toggleRespect: {
    tombstoneId: string;
    respectCount: number;
    hasRespected: boolean;
  };
};

export type CreateCommentMutationVariables = Exact<{
  tombstoneId: Scalars['String']['input'];
  input: CreateCommentInput;
}>;

export type CreateCommentMutation = {
  createComment: {
    id: string;
    message: string;
    nickname: string;
    icon: string;
    isAuthor: boolean;
    isOwner: boolean;
    createdAt: string;
  };
};

export type DeleteCommentMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteCommentMutation = { deleteComment: boolean };

export type ReportTombstoneMutationVariables = Exact<{
  input: CreateReportInput;
}>;

export type ReportTombstoneMutation = {
  reportTombstone: { success: boolean; message?: string | null };
};

export type TombstoneDetailQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type TombstoneDetailQuery = {
  tombstone?: {
    id: string;
    title: string;
    story: string;
    deathDate: string;
    birthDate?: string | null;
    burialStyle: BurialStyle;
    anonymousName: string;
    icon: string;
    hashtags: Array<string>;
    imageUrl?: string | null;
    isAscended: boolean;
    ascensionStory?: string | null;
    ascensionImageUrl?: string | null;
    ascendedAt?: string | null;
    respectCount: number;
    commentCount: number;
    hasRespected: boolean;
    isOwner: boolean;
    createdAt: string;
    location?: {
      name: string;
      lat?: number | null;
      lng?: number | null;
      continent?: string | null;
      country?: string | null;
      state?: string | null;
      city?: string | null;
      district?: string | null;
      postcode?: string | null;
      address?: string | null;
    } | null;
  } | null;
  previewComments: Array<{
    id: string;
    message: string;
    nickname: string;
    icon: string;
    isAuthor: boolean;
    isOwner: boolean;
    createdAt: string;
  }>;
};

export type PreviewCommentsQueryVariables = Exact<{
  tombstoneId: Scalars['String']['input'];
  limit?: Scalars['Int']['input'];
}>;

export type PreviewCommentsQuery = {
  previewComments: Array<{
    id: string;
    message: string;
    nickname: string;
    icon: string;
    isAuthor: boolean;
    isOwner: boolean;
    createdAt: string;
  }>;
};

export type CommentsQueryVariables = Exact<{
  tombstoneId: Scalars['String']['input'];
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;

export type CommentsQuery = {
  comments: {
    edges: Array<{
      cursor: string;
      node: {
        id: string;
        message: string;
        nickname: string;
        icon: string;
        isAuthor: boolean;
        isOwner: boolean;
        createdAt: string;
      };
    }>;
    pageInfo: { hasNextPage: boolean; endCursor?: string | null };
  };
};

export type MeQueryVariables = Exact<{ [key: string]: never }>;

export type MeQuery = {
  me: { id: string; email?: string | null; nickname: string; role: Role };
};

export type TombstoneRespectFieldsFragment = {
  id: string;
  respectCount: number;
  hasRespected: boolean;
};

export type TombstoneCommentCountFragment = {
  id: string;
  commentCount: number;
};

export type GetAvatarUploadUrlMutationVariables = Exact<{
  contentType: Scalars['String']['input'];
  fileExtension: Scalars['String']['input'];
  fileSize?: InputMaybe<Scalars['Int']['input']>;
}>;

export type GetAvatarUploadUrlMutation = {
  getAvatarUploadUrl: { uploadUrl: string; publicUrl: string; key: string };
};

export type GetTombstoneUploadUrlMutationVariables = Exact<{
  contentType: Scalars['String']['input'];
  fileExtension: Scalars['String']['input'];
  fileSize?: InputMaybe<Scalars['Int']['input']>;
}>;

export type GetTombstoneUploadUrlMutation = {
  getTombstoneUploadUrl: { uploadUrl: string; publicUrl: string; key: string };
};

export const TombstoneRespectFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'TombstoneRespectFields' },
      typeCondition: {
        kind: 'NamedType',
        name: { kind: 'Name', value: 'Tombstone' }
      },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'respectCount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hasRespected' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<TombstoneRespectFieldsFragment, unknown>;
export const TombstoneCommentCountFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'TombstoneCommentCount' },
      typeCondition: {
        kind: 'NamedType',
        name: { kind: 'Name', value: 'Tombstone' }
      },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'commentCount' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<TombstoneCommentCountFragment, unknown>;
export const TrendingHashtagsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'TrendingHashtags' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'limit' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'trendingHashtags' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'limit' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                { kind: 'Field', name: { kind: 'Name', value: 'count' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  TrendingHashtagsQuery,
  TrendingHashtagsQueryVariables
>;
export const CreateTombstoneDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateTombstone' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'input' }
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'CreateTombstoneInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createTombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'input' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'story' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deathDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'burialStyle' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'anonymousName' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'hashtags' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'location' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lat' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lng' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'continent' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'country' }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'state' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'district' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'postcode' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'address' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'googlePlaceId' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'placeName' }
                      }
                    ]
                  }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'isAscended' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'respectCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'commentCount' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  CreateTombstoneMutation,
  CreateTombstoneMutationVariables
>;
export const UpdateTombstoneDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateTombstone' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'input' }
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'UpdateTombstoneInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateTombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'input' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'story' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hashtags' } },
                { kind: 'Field', name: { kind: 'Name', value: 'imageUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'location' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lat' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lng' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'continent' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'country' }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'state' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'district' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'postcode' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'address' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'googlePlaceId' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'placeName' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  UpdateTombstoneMutation,
  UpdateTombstoneMutationVariables
>;
export const DeleteTombstoneDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteTombstone' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteTombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ]
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  DeleteTombstoneMutation,
  DeleteTombstoneMutationVariables
>;
export const AscendTombstoneDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AscendTombstone' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'input' }
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'AscendTombstoneInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ascendTombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'input' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isAscended' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ascensionStory' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ascensionImageUrl' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'ascendedAt' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  AscendTombstoneMutation,
  AscendTombstoneMutationVariables
>;
export const SaveAiDataDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'SaveAiData' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'tombstoneId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'aiComfortMessage' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'similarCountSnapshot' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'saveAiData' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'tombstoneId' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'aiComfortMessage' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'aiComfortMessage' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'similarCountSnapshot' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'similarCountSnapshot' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'aiComfortMessage' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'similarCountSnapshot' }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<SaveAiDataMutation, SaveAiDataMutationVariables>;
export const SearchHashtagsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'SearchHashtags' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'query' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'limit' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'searchHashtags' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'query' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'query' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'limit' }
                }
              }
            ]
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<SearchHashtagsQuery, SearchHashtagsQueryVariables>;
export const TombstoneDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Tombstone' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'story' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deathDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'birthDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'burialStyle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'category' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'anonymousName' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'hashtags' } },
                { kind: 'Field', name: { kind: 'Name', value: 'imageUrl' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'location' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lat' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lng' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'continent' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'country' }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'state' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'district' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'postcode' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'address' }
                      }
                    ]
                  }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'isAscended' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ascensionStory' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'ascendedAt' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'respectCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'commentCount' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isOwner' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'aiComfortMessage' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'similarCountSnapshot' }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<TombstoneQuery, TombstoneQueryVariables>;
export const SimilarExperiencesCountDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'SimilarExperiencesCount' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'tombstoneId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'limit' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'similarTombstones' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'tombstoneId' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'limit' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'similarCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'similarity' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  SimilarExperiencesCountQuery,
  SimilarExperiencesCountQueryVariables
>;
export const MyTombstonesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'MyTombstones' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'filter' }
          },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'MyTombstoneFilterInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'myTombstones' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'first' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'filter' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'filter' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'totalCount' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'pageInfo' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'hasNextPage' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'endCursor' }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'edges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'cursor' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'node' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'id' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'title' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'story' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'deathDate' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'burialStyle' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hashtags' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'imageUrl' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'isAscended' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ascensionStory' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ascensionImageUrl' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ascendedAt' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'respectCount' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'commentCount' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'createdAt' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'category' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'location' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'lat' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'lng' }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<MyTombstonesQuery, MyTombstonesQueryVariables>;
export const AscendedTombstonesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'AscendedTombstones' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'after' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'sort' } },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'AscendedSortInput' }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'filter' }
          },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'AscendedFilterInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ascendedTombstones' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'first' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'after' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'sort' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'sort' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'filter' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'filter' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'totalCount' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'pageInfo' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'hasNextPage' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'endCursor' }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'edges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'cursor' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'node' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'id' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'title' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'story' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'deathDate' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'burialStyle' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'anonymousName' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hashtags' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'respectCount' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'commentCount' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'isAscended' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ascensionStory' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ascensionImageUrl' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ascendedAt' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'imageUrl' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'createdAt' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'category' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'isOwner' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'location' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'lat' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'lng' }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  AscendedTombstonesQuery,
  AscendedTombstonesQueryVariables
>;
export const PlaceDetailForPanelDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PlaceDetailForPanel' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'slug' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'after' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'sort' } },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'TombstoneSortInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'placeBySlug' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'slug' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'slug' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'todayBuriedCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'first' }
                      }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'after' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'after' }
                      }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'sort' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'sort' }
                      }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'cursor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'category' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'hashtags' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'respectCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'createdAt' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'isAscended' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'anonymousName'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'location' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'name' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'city' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: {
                                            kind: 'Name',
                                            value: 'country'
                                          }
                                        }
                                      ]
                                    }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'pageInfo' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hasNextPage' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'endCursor' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  PlaceDetailForPanelQuery,
  PlaceDetailForPanelQueryVariables
>;
export const ConstellationsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Constellations' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'constellations' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'baseName' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'stars' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'category' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'respectCount' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'isOwner' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'ascendedAt' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'starTheta' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'starPhi' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'starSlot' }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'story' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'ascensionStory' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'anonymousName' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'hashtags' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'imageUrl' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'locationName' }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'lat' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lng' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ConstellationsQuery, ConstellationsQueryVariables>;
export const PlaceBySlugDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PlaceBySlug' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'slug' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'sort' } },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'TombstoneSortInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'placeBySlug' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'slug' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'slug' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'slug' } },
                { kind: 'Field', name: { kind: 'Name', value: 'address' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'latitude' } },
                { kind: 'Field', name: { kind: 'Name', value: 'longitude' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'todayBuriedCount' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'limit' },
                      value: { kind: 'IntValue', value: '10' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: { kind: 'IntValue', value: '20' }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'sort' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'sort' }
                      }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'totalCount' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'pageInfo' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hasNextPage' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'endCursor' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'cursor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'deathDate' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'burialStyle' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'category' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'anonymousName'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'hashtags' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'respectCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'commentCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'hasRespected'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'isAscended' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'imageUrl' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'createdAt' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'location' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'name' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'city' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: {
                                            kind: 'Name',
                                            value: 'country'
                                          }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lat' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lng' }
                                        }
                                      ]
                                    }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PlaceBySlugQuery, PlaceBySlugQueryVariables>;
export const PlaceStatsByGoogleIdDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PlaceStatsByGoogleId' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'googlePlaceId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'placeByGoogleId' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'googlePlaceId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'slug' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'todayBuriedCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'limit' },
                      value: { kind: 'IntValue', value: '5' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  PlaceStatsByGoogleIdQuery,
  PlaceStatsByGoogleIdQueryVariables
>;
export const PlaceByGoogleIdDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PlaceByGoogleId' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'googlePlaceId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'placeByGoogleId' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'googlePlaceId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'slug' } },
                { kind: 'Field', name: { kind: 'Name', value: 'address' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'latitude' } },
                { kind: 'Field', name: { kind: 'Name', value: 'longitude' } },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'todayBuriedCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'limit' },
                      value: { kind: 'IntValue', value: '10' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: { kind: 'IntValue', value: '20' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'totalCount' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'pageInfo' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hasNextPage' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'endCursor' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'cursor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'deathDate' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'burialStyle' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'anonymousName'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'hashtags' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'respectCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'commentCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'hasRespected'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'isAscended' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'imageUrl' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'createdAt' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'location' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'name' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'city' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: {
                                            kind: 'Name',
                                            value: 'country'
                                          }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lat' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lng' }
                                        }
                                      ]
                                    }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  PlaceByGoogleIdQuery,
  PlaceByGoogleIdQueryVariables
>;
export const PlaceDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Place' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'place' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'address' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'latitude' } },
                { kind: 'Field', name: { kind: 'Name', value: 'longitude' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'limit' },
                      value: { kind: 'IntValue', value: '10' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: { kind: 'IntValue', value: '20' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'totalCount' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'pageInfo' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hasNextPage' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'endCursor' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'cursor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'deathDate' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'burialStyle' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'anonymousName'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'hashtags' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'respectCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'commentCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'hasRespected'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'isAscended' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'imageUrl' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'createdAt' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'location' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'name' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'city' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: {
                                            kind: 'Name',
                                            value: 'country'
                                          }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lat' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lng' }
                                        }
                                      ]
                                    }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PlaceQuery, PlaceQueryVariables>;
export const PopularPlacesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PopularPlaces' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'limit' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'filter' }
          },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'PlaceFilterInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'popularPlaces' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'limit' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'filter' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'filter' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'slug' } },
                { kind: 'Field', name: { kind: 'Name', value: 'address' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'latitude' } },
                { kind: 'Field', name: { kind: 'Name', value: 'longitude' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                { kind: 'Field', name: { kind: 'Name', value: 'types' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PopularPlacesQuery, PopularPlacesQueryVariables>;
export const PopularPoIsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PopularPOIs' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'limit' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'filter' }
          },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'PlaceFilterInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'popularPOIs' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'limit' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'filter' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'filter' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'slug' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'latitude' } },
                { kind: 'Field', name: { kind: 'Name', value: 'longitude' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'limit' },
                      value: { kind: 'IntValue', value: '3' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: { kind: 'IntValue', value: '3' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'category' }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PopularPoIsQuery, PopularPoIsQueryVariables>;
export const PlacesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Places' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'after' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'filter' }
          },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'PlaceFilterInput' }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'sort' } },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'PlaceSortInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'places' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'first' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'after' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'filter' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'filter' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'sort' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'sort' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'totalCount' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'pageInfo' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'hasNextPage' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'endCursor' }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'edges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'cursor' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'node' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'id' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'googlePlaceId' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'name' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'slug' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'address' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'city' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'country' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'latitude' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'longitude' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'tombstoneCount' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'totalRespects' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PlacesQuery, PlacesQueryVariables>;
export const PlaceBySlugPaginatedDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PlaceBySlugPaginated' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'slug' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'after' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'sort' } },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'TombstoneSortInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'placeBySlug' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'slug' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'slug' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'slug' } },
                { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                { kind: 'Field', name: { kind: 'Name', value: 'country' } },
                { kind: 'Field', name: { kind: 'Name', value: 'primaryType' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstoneCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalRespects' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'todayBuriedCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'trendingHashtags' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'limit' },
                      value: { kind: 'IntValue', value: '10' }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'tag' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'count' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'first' }
                      }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'after' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'after' }
                      }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'sort' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'sort' }
                      }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'pageInfo' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hasNextPage' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'endCursor' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'cursor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'category' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'anonymousName'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'hashtags' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'respectCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'createdAt' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'isAscended' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'location' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'name' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'city' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: {
                                            kind: 'Name',
                                            value: 'country'
                                          }
                                        }
                                      ]
                                    }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  PlaceBySlugPaginatedQuery,
  PlaceBySlugPaginatedQueryVariables
>;
export const PlaceTombstonesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PlaceTombstones' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'googlePlaceId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'after' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'sort' } },
          type: {
            kind: 'NamedType',
            name: { kind: 'Name', value: 'TombstoneSortInput' }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'placeByGoogleId' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'googlePlaceId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'googlePlaceId' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tombstones' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'first' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'first' }
                      }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'after' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'after' }
                      }
                    },
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'sort' },
                      value: {
                        kind: 'Variable',
                        name: { kind: 'Name', value: 'sort' }
                      }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'totalCount' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'pageInfo' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'hasNextPage' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'endCursor' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'edges' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'cursor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'id' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'title' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'story' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'deathDate' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'burialStyle' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'category' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'anonymousName'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'hashtags' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'respectCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'commentCount'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: {
                                      kind: 'Name',
                                      value: 'hasRespected'
                                    }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'isAscended' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'imageUrl' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'createdAt' }
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'location' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'name' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'city' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: {
                                            kind: 'Name',
                                            value: 'country'
                                          }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lat' }
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'lng' }
                                        }
                                      ]
                                    }
                                  }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  PlaceTombstonesQuery,
  PlaceTombstonesQueryVariables
>;
export const ToggleRespectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ToggleRespect' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'tombstoneId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'toggleRespect' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'tombstoneId' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'tombstoneId' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'respectCount' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'hasRespected' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  ToggleRespectMutation,
  ToggleRespectMutationVariables
>;
export const CreateCommentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateComment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'tombstoneId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'input' }
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'CreateCommentInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createComment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'tombstoneId' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'input' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'message' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nickname' } },
                { kind: 'Field', name: { kind: 'Name', value: 'icon' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isAuthor' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isOwner' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  CreateCommentMutation,
  CreateCommentMutationVariables
>;
export const DeleteCommentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteComment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteComment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ]
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  DeleteCommentMutation,
  DeleteCommentMutationVariables
>;
export const ReportTombstoneDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ReportTombstone' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'input' }
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'CreateReportInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reportTombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'input' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'success' } },
                { kind: 'Field', name: { kind: 'Name', value: 'message' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  ReportTombstoneMutation,
  ReportTombstoneMutationVariables
>;
export const TombstoneDetailDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'TombstoneDetail' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tombstone' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'story' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deathDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'birthDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'burialStyle' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'anonymousName' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'icon' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hashtags' } },
                { kind: 'Field', name: { kind: 'Name', value: 'imageUrl' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'location' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lat' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'lng' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'continent' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'country' }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'state' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'city' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'district' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'postcode' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'address' }
                      }
                    ]
                  }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'isAscended' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ascensionStory' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ascensionImageUrl' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'ascendedAt' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'respectCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'commentCount' }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'hasRespected' }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'isOwner' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'previewComments' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: { kind: 'IntValue', value: '10' }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'message' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nickname' } },
                { kind: 'Field', name: { kind: 'Name', value: 'icon' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isAuthor' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isOwner' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  TombstoneDetailQuery,
  TombstoneDetailQueryVariables
>;
export const PreviewCommentsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PreviewComments' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'tombstoneId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'limit' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          },
          defaultValue: { kind: 'IntValue', value: '10' }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'previewComments' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'tombstoneId' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'limit' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'limit' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'message' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nickname' } },
                { kind: 'Field', name: { kind: 'Name', value: 'icon' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isAuthor' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isOwner' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  PreviewCommentsQuery,
  PreviewCommentsQueryVariables
>;
export const CommentsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Comments' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'tombstoneId' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'first' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'after' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'comments' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'tombstoneId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'tombstoneId' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'first' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'after' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'edges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'node' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'id' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'message' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'nickname' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'icon' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'isAuthor' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'isOwner' }
                            },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'createdAt' }
                            }
                          ]
                        }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'cursor' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'pageInfo' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'hasNextPage' }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'endCursor' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CommentsQuery, CommentsQueryVariables>;
export const MeDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Me' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'me' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'email' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nickname' } },
                { kind: 'Field', name: { kind: 'Name', value: 'role' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<MeQuery, MeQueryVariables>;
export const GetAvatarUploadUrlDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'GetAvatarUploadUrl' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'contentType' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'fileExtension' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'fileSize' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'getAvatarUploadUrl' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'contentType' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'contentType' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'fileExtension' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'fileExtension' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'fileSize' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'fileSize' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'uploadUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'publicUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'key' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  GetAvatarUploadUrlMutation,
  GetAvatarUploadUrlMutationVariables
>;
export const GetTombstoneUploadUrlDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'GetTombstoneUploadUrl' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'contentType' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'fileExtension' }
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'fileSize' }
          },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'getTombstoneUploadUrl' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'contentType' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'contentType' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'fileExtension' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'fileExtension' }
                }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'fileSize' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'fileSize' }
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'uploadUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'publicUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'key' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  GetTombstoneUploadUrlMutation,
  GetTombstoneUploadUrlMutationVariables
>;
