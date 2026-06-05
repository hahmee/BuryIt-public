export const typeDefs = /* GraphQL */ `
  scalar DateTime

  type Location {
    name: String
    continent: String
    country: String
    state: String
    city: String
    district: String
    postcode: String
    address: String
    lat: Float!
    lng: Float!
  }

  type User {
    id: String!
    email: String
    nickname: String!
    role: String!
  }

  type Tombstone {
    id: String!
    title: String!
    story: String!
    birthDate: DateTime
    deathDate: DateTime!
    burialStyle: String!
    category: String
    anonymousName: String!
    icon: String!
    hashtags: [String!]!
    respectCount: Int!
    commentCount: Int!
    hasRespected: Boolean!
    isAscended: Boolean!
    imageUrl: String
    ascensionStory: String
    ascensionImageUrl: String
    ascendedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
    isOwner: Boolean!
    location: Location!
    placeTypes: [String!]!
  }

  type TombstoneEdge {
    cursor: String!
    node: Tombstone!
  }

  type PageInfo {
    hasNextPage: Boolean!
    endCursor: String
  }

  type TombstoneConnection {
    totalCount: Int!
    pageInfo: PageInfo!
    edges: [TombstoneEdge!]!
  }

  type Comment {
    id: String!
    message: String!
    nickname: String!
    icon: String!
    isAuthor: Boolean!
    isOwner: Boolean!
    createdAt: DateTime!
  }

  type CommentEdge {
    cursor: String!
    node: Comment!
  }

  type CommentConnection {
    edges: [CommentEdge!]!
    pageInfo: PageInfo!
  }

  type RespectResult {
    tombstoneId: String!
    respectCount: Int!
    hasRespected: Boolean!
  }

  type TrendingHashtag {
    tag: String!
    count: Int!
  }

  input CoordinatesInput {
    lat: Float!
    lng: Float!
  }

  input BoundsInput {
    northEast: CoordinatesInput!
    southWest: CoordinatesInput!
  }

  input TombstoneFilterInput {
    bounds: BoundsInput
    category: String
    country: String
    hashtag: String
    isAscended: Boolean
    placeId: String
    search: String
  }

  enum TombstoneSortField {
    CREATED_AT
    HOT
    RANDOM
    RESPECT_COUNT
    RISING
  }

  enum SortDirection {
    ASC
    DESC
  }

  input TombstoneSortInput {
    field: TombstoneSortField
    direction: SortDirection
  }

  type Query {
    me: User
    tombstone(id: String!): Tombstone
    hotTombstones(limit: Int): [Tombstone!]!
    trendingHashtags(limit: Int): [TrendingHashtag!]!
    relatedTombstones(
      tombstoneId: String!
      limit: Int
      offset: Int
    ): [Tombstone!]!
    tombstones(
      first: Int!
      after: String
      filter: TombstoneFilterInput
      sort: TombstoneSortInput
    ): TombstoneConnection!
    tombstonesByLocation(bounds: BoundsInput!, limit: Int!): [Tombstone!]!
    comments(
      tombstoneId: String!
      first: Int!
      after: String
    ): CommentConnection!
    previewComments(tombstoneId: String!, limit: Int = 10): [Comment!]!
  }

  type Mutation {
    toggleRespect(tombstoneId: String!): RespectResult!
    createComment(
      tombstoneId: String!
      message: String!
      nickname: String
      icon: String
    ): Comment!
  }

  type Subscription {
    tombstoneCreated: Tombstone!
    tombstoneAscended: TombstoneAscendedPayload!
  }

  type TombstoneAscendedPayload {
    id: String!
    title: String!
    location: Location!
  }
`;
