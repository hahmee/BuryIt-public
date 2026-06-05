import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Tombstone } from '@/gql/graphql';

const mockUseIntersectionObserver = vi.fn();

vi.mock('@/hooks/use-intersection-observer', () => ({
  useIntersectionObserver: (args: unknown) => mockUseIntersectionObserver(args)
}));

const mockFeedCard = vi.fn();

vi.mock('./FeedCard', () => ({
  FeedCard: (props: unknown) => {
    mockFeedCard(props);
    const p = props as { tombstone: Tombstone };
    return <div data-testid={`feed-card-${p.tombstone.id}`} />;
  }
}));

import { FeedList } from './FeedList';

function createTombstone(id: string): Tombstone {
  return {
    id,
    createdAt: new Date('2024-01-01T00:00:00.000Z').toISOString(),
    deathDate: new Date('2024-01-01T00:00:00.000Z').toISOString(),
    title: `title-${id}`,
    story: `story-${id}`,
    anonymousName: `anon-${id}`,
    icon: 'ghost',
    isAscended: false,
    imageUrl: null,
    ascensionStory: null,
    ascensionImageUrl: null,
    category: null,
    hashtags: [],
    location: null,
    respectCount: 0,
    hasRespected: false,
    commentCount: 0
  } as unknown as Tombstone;
}

describe('FeedList', () => {
  beforeEach(() => {
    mockFeedCard.mockClear();
    mockUseIntersectionObserver.mockReset();
    mockUseIntersectionObserver.mockReturnValue({
      ref: vi.fn(),
      isIntersecting: false,
      entry: null
    });
  });

  it('renders one FeedCard per tombstone and passes basePath/priority', () => {
    const tombstones = ['a', 'b', 'c', 'd'].map(createTombstone);

    render(
      <FeedList tombstones={tombstones} basePath='/grave' hasNextPage={false} />
    );

    expect(screen.getByTestId('feed-card-a')).toBeInTheDocument();
    expect(screen.getByTestId('feed-card-b')).toBeInTheDocument();
    expect(screen.getByTestId('feed-card-c')).toBeInTheDocument();
    expect(screen.getByTestId('feed-card-d')).toBeInTheDocument();

    // 가상화 도입 후 measure cycle 로 render 수가 정확히 N 이 아니지만,
    // 각 tombstone 의 마지막 props 는 정확해야 한다.
    const lastCallByTombstoneId = new Map<string, any>();
    for (const [props] of mockFeedCard.mock.calls) {
      const p = props as { tombstone: Tombstone };
      lastCallByTombstoneId.set(p.tombstone.id, props);
    }

    expect(lastCallByTombstoneId.size).toBe(4);
    expect(lastCallByTombstoneId.get('a').basePath).toBe('/grave');
    expect(lastCallByTombstoneId.get('a').priority).toBe(true);
    expect(lastCallByTombstoneId.get('b').priority).toBe(true);
    expect(lastCallByTombstoneId.get('c').priority).toBe(true);
    expect(lastCallByTombstoneId.get('d').priority).toBe(false);
  });

  it('shows loading indicator when fetchingMore is true', () => {
    render(<FeedList tombstones={[]} fetchingMore={true} hasNextPage={true} />);

    expect(screen.getByText('Summoning more souls...')).toBeInTheDocument();
  });

  it('shows end marker when there is no next page and there are items', () => {
    render(
      <FeedList tombstones={[createTombstone('a')]} hasNextPage={false} />
    );

    expect(
      screen.getByText("You've reached the end of the graveyard")
    ).toBeInTheDocument();
    expect(screen.getByText('No more souls to discover')).toBeInTheDocument();
  });

  it('calls onLoadMore when last item intersects and more pages exist', () => {
    const onLoadMore = vi.fn();

    mockUseIntersectionObserver.mockReturnValue({
      ref: vi.fn(),
      isIntersecting: true,
      entry: null
    });

    render(
      <FeedList
        tombstones={[createTombstone('a')]}
        hasNextPage={true}
        fetchingMore={false}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });
});
