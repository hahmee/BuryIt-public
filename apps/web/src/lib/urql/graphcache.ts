// ========================================
// URQL GraphCache(정규화 캐시 설정 파일) 설정
//   ✅ 낙관적 업데이트 (optimistic)
//   ✅ 서버 응답 후 캐시 업데이트 (updates)
//   ✅ 캐시 키 설정 (keys)
//   ✅ 캐시 조회 방법 (resolvers)
// ========================================

import { gql } from '@urql/core';
//  정규화 캐시 (직접 설정 필요)
import { cacheExchange } from '@urql/exchange-graphcache';

export const graphcacheExchange = cacheExchange({
  // ========================================
  // resolvers: 캐시에서 데이터 찾는 방법 (다른 쿼리로 같은 데이터를 조회할 때 → 캐시에서 바로 반환)
  // ========================================
  resolvers: {
    Query: {
      // 묘비 상세 조회 시 → 캐시에 이미 있으면 바로 반환
      tombstone: (parent, args, cache) => {
        const entityKey = { __typename: 'Tombstone', id: args.id as string };
        const key = cache.keyOfEntity(entityKey);
        const cached = key ? cache.resolve(key, '__typename') : null;
        return cached ? entityKey : undefined;
      }
    }
  },

  // ========================================
  // keys: 캐시 저장 키 설정
  // ========================================
  keys: {
    // Location, PageInfo는 id가 없어서 별도 저장 안 함
    Location: () => null,
    PageInfo: () => null
  },

  // ========================================
  // optimistic: 낙관적 업데이트 (서버 응답 전에 미리 수정!)
  //
  // 흐름:
  // 1. 버튼 클릭
  // 2. 여기서 캐시 "미리" 수정 → 화면 즉시 반영!
  // 3. 서버 요청 (백그라운드)
  // 4. 성공 → 유지 / 실패 → 롤백
  // ========================================
  optimistic: {
    // ----------------------------------------
    // 헌화 토글 - 즉시 UI 업데이트
    //
    // 예: 49 → 클릭 → 즉시 50 (서버 안 기다림)
    // ----------------------------------------
    toggleRespect: (args, cache) => {
      const tombstoneId = args.tombstoneId as string;

      // 1. 캐시에서 현재 값 가져오기
      const currentCount = cache.resolve(
        { __typename: 'Tombstone', id: tombstoneId },
        'respectCount'
      ) as number | null;

      const hasRespected = cache.resolve(
        { __typename: 'Tombstone', id: tombstoneId },
        'hasRespected'
      ) as boolean | null;

      // 캐시에 데이터 없으면 스킵
      if (currentCount == null || hasRespected == null) {
        return null;
      }

      // 2. 새 값 반환 → 캐시가 이걸로 미리 업데이트됨
      return {
        __typename: 'RespectResult',
        tombstoneId,
        // 이미 눌렀으면 -1, 안 눌렀으면 +1
        respectCount: currentCount + (hasRespected ? -1 : 1),
        hasRespected: !hasRespected
      };
    },

    // ----------------------------------------
    // 댓글 생성 - optimistic update
    // ----------------------------------------
    createComment: (args, _cache) => {
      const input = args.input as { message: string };
      return {
        __typename: 'Comment',
        id: `optimistic-${Date.now()}`,
        message: input.message,
        nickname: 'You',
        icon: null,
        isAuthor: false,
        isOwner: true,
        createdAt: new Date().toISOString()
      };
    },

    // 댓글 삭제 - 즉시 삭제된 것처럼 보이게
    deleteComment: () => true,

    // 묘비 삭제 - 즉시 삭제된 것처럼 보이게
    deleteTombstone: () => true
  },

  // ========================================
  // updates: 서버 응답 후 캐시 업데이트
  //
  // 낙관적 업데이트 후 서버 응답이 오면 여기서 "확정"
  // ========================================
  updates: {
    Mutation: {
      // ----------------------------------------
      // 헌화 토글 - 서버 응답으로 캐시 확정
      // ----------------------------------------
      toggleRespect: (result, args, cache) => {
        const data = result.toggleRespect as {
          tombstoneId: string;
          respectCount: number;
          hasRespected: boolean;
        } | null;

        if (!data) return;

        // 서버에서 온 "진짜" 값으로 캐시 업데이트
        cache.writeFragment(
          gql`
            fragment TombstoneRespectFields on Tombstone {
              id
              respectCount
              hasRespected
            }
          `,
          {
            __typename: 'Tombstone',
            id: data.tombstoneId,
            respectCount: data.respectCount,
            hasRespected: data.hasRespected
          }
        );
      },

      // ----------------------------------------
      // 댓글 생성 - 캐시 업데이트
      // ----------------------------------------
      createComment: (result, args, cache) => {
        const comment = result.createComment as {
          id: string;
          message: string;
          anonymousName: string;
          isOwner: boolean;
          createdAt: string;
        } | null;

        if (!comment) return;

        const tombstoneId = args.tombstoneId as string;

        // 댓글 목록 다시 불러오기 (무효화)
        cache.invalidate('Query', 'previewComments', {
          tombstoneId,
          limit: 10
        });

        // 댓글 수 +1
        const currentCount = cache.resolve(
          { __typename: 'Tombstone', id: tombstoneId },
          'commentCount'
        ) as number | null;

        if (currentCount !== null) {
          cache.writeFragment(
            gql`
              fragment TombstoneCommentCount on Tombstone {
                id
                commentCount
              }
            `,
            {
              __typename: 'Tombstone',
              id: tombstoneId,
              commentCount: currentCount + 1
            }
          );
        }
      },

      // ----------------------------------------
      // 댓글 삭제 - 캐시에서 제거
      // ----------------------------------------
      deleteComment: (result, args, cache) => {
        if (!result.deleteComment) return;

        const commentId = args.id as string;
        // 해당 댓글 캐시에서 삭제
        cache.invalidate({ __typename: 'Comment', id: commentId });
      },

      // ----------------------------------------
      // 묘비 삭제 - 캐시에서 제거
      // ----------------------------------------
      deleteTombstone: (result, args, cache) => {
        if (!result.deleteTombstone) return;

        const tombstoneId = args.id as string;

        // 해당 묘비 캐시에서 삭제
        cache.invalidate({ __typename: 'Tombstone', id: tombstoneId });

        // 모든 tombstones 쿼리 무효화 (필터/정렬 조합 전부)
        const allFields = cache.inspectFields('Query');
        allFields.forEach((field) => {
          if (field.fieldName === 'tombstones') {
            cache.invalidate('Query', field.fieldName, field.arguments);
          }
        });
      },

      // ----------------------------------------
      // 묘비 생성 - 모든 목록 캐시 무효화
      // ----------------------------------------
      createTombstone: (result, args, cache) => {
        const tombstone = result.createTombstone;
        if (!tombstone) return;

        // 모든 tombstones 쿼리 무효화 (필터/정렬 조합 전부)
        const allFields = cache.inspectFields('Query');
        allFields.forEach((field) => {
          if (field.fieldName === 'tombstones') {
            cache.invalidate('Query', field.fieldName, field.arguments);
          }
        });
      }
    }
  }
});
