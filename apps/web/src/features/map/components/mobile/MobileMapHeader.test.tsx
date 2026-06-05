import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileMapHeader } from './MobileMapHeader';

describe('MobileMapHeader', () => {
  it('hashtag 가 null 이면 placeholder 텍스트가 보이고 클리어 버튼은 없다', () => {
    render(
      <MobileMapHeader
        hashtag={null}
        onOpenSearch={() => {}}
        onClearHashtag={() => {}}
      />
    );

    expect(screen.getByText('Search places or #hashtags')).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Clear hashtag filter')
    ).not.toBeInTheDocument();
  });

  it('hashtag 가 있으면 # 접두 텍스트와 클리어 버튼을 노출한다', () => {
    render(
      <MobileMapHeader
        hashtag='foo'
        onOpenSearch={() => {}}
        onClearHashtag={() => {}}
      />
    );

    expect(screen.getByText('#foo')).toBeInTheDocument();
    expect(screen.getByLabelText('Clear hashtag filter')).toBeInTheDocument();
  });

  it('검색바 클릭 시 onOpenSearch 가 호출된다', () => {
    const onOpenSearch = vi.fn();
    render(
      <MobileMapHeader
        hashtag={null}
        onOpenSearch={onOpenSearch}
        onClearHashtag={() => {}}
      />
    );

    fireEvent.click(screen.getByLabelText('Open search'));
    expect(onOpenSearch).toHaveBeenCalledTimes(1);
  });

  it('해시태그 클리어 버튼 클릭 시 onClearHashtag 가 호출되고 검색은 열리지 않는다', () => {
    const onOpenSearch = vi.fn();
    const onClearHashtag = vi.fn();
    render(
      <MobileMapHeader
        hashtag='foo'
        onOpenSearch={onOpenSearch}
        onClearHashtag={onClearHashtag}
      />
    );

    fireEvent.click(screen.getByLabelText('Clear hashtag filter'));
    expect(onClearHashtag).toHaveBeenCalledTimes(1);
    expect(onOpenSearch).not.toHaveBeenCalled();
  });
});
