import type { Tombstone } from '@/gql/graphql';

// ============================================
// LSP: 공통 카드 계약
// ============================================
// 모든 묘비 카드가 공유하는 최소 계약입니다.
// 이 계약만 지키면 호출부는 어떤 구현체든 교체 가능.
// 새 카드 variant를 만들 때 이 인터페이스를 extend 해서 시작합니다.

export interface BaseTombstoneCardProps {
  tombstone: Tombstone;
  onClick?: () => void;
}

// ============================================
// ISP: 역할별 옵션 interface
// ============================================
// 카드 variant마다 필요한 책임을 골라서 조합합니다.
// 사용하지 않는 책임(훅, 핸들러)에 의존하지 않도록 분리.

/** 맵 사이드바처럼 호버/선택 상태를 가지는 카드 */
export interface SelectableTombstoneCardProps {
  isHovered: boolean;
  isSelected: boolean;
  onHover: () => void;
  onLeave: () => void;
}

/** 피드/리스트 카드처럼 라우팅·LCP 옵션을 받는 카드 */
export interface NavigableTombstoneCardProps {
  basePath?: string;
  priority?: boolean;
}
