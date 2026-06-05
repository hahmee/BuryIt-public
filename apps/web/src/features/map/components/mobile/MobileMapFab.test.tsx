import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileMapFab } from './MobileMapFab';

const noop = () => {};

function open() {
  fireEvent.click(screen.getByLabelText('Open map actions'));
}

describe('MobileMapFab', () => {
  it('visible=false 면 아무것도 렌더되지 않는다', () => {
    const { container } = render(
      <MobileMapFab
        visible={false}
        buryMode={false}
        onToggleBuryMode={noop}
        onLocateUser={noop}
        onResetBearing={noop}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('기본 상태는 메뉴가 닫혀 있고 메인 FAB 만 보인다', () => {
    render(
      <MobileMapFab
        visible
        buryMode={false}
        onToggleBuryMode={noop}
        onLocateUser={noop}
        onResetBearing={noop}
      />
    );
    expect(screen.getByLabelText('Open map actions')).toBeInTheDocument();
    expect(screen.queryByLabelText('Toggle bury mode')).not.toBeInTheDocument();
  });

  it('메인 FAB 클릭 시 확장 메뉴 3개가 노출된다', () => {
    render(
      <MobileMapFab
        visible
        buryMode={false}
        onToggleBuryMode={noop}
        onLocateUser={noop}
        onResetBearing={noop}
      />
    );
    open();
    expect(screen.getByLabelText('Toggle bury mode')).toBeInTheDocument();
    expect(screen.getByLabelText('Center to my location')).toBeInTheDocument();
    expect(screen.getByLabelText('Reset map bearing')).toBeInTheDocument();
  });

  it('Bury Mode 클릭 시 onToggleBuryMode 가 호출되고 메뉴가 닫힌다', () => {
    const onToggleBuryMode = vi.fn();
    render(
      <MobileMapFab
        visible
        buryMode={false}
        onToggleBuryMode={onToggleBuryMode}
        onLocateUser={noop}
        onResetBearing={noop}
      />
    );
    open();
    fireEvent.click(screen.getByLabelText('Toggle bury mode'));
    expect(onToggleBuryMode).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText('Toggle bury mode')).not.toBeInTheDocument();
  });

  it('내 위치 클릭 시 onLocateUser 가 호출되고 메뉴가 닫힌다', () => {
    const onLocateUser = vi.fn();
    render(
      <MobileMapFab
        visible
        buryMode={false}
        onToggleBuryMode={noop}
        onLocateUser={onLocateUser}
        onResetBearing={noop}
      />
    );
    open();
    fireEvent.click(screen.getByLabelText('Center to my location'));
    expect(onLocateUser).toHaveBeenCalledTimes(1);
  });

  it('방향 리셋 클릭 시 onResetBearing 이 호출된다', () => {
    const onResetBearing = vi.fn();
    render(
      <MobileMapFab
        visible
        buryMode={false}
        onToggleBuryMode={noop}
        onLocateUser={noop}
        onResetBearing={onResetBearing}
      />
    );
    open();
    fireEvent.click(screen.getByLabelText('Reset map bearing'));
    expect(onResetBearing).toHaveBeenCalledTimes(1);
  });

  it('buryMode=true 일 때 Bury 버튼의 aria-pressed 가 true 다', () => {
    render(
      <MobileMapFab
        visible
        buryMode
        onToggleBuryMode={noop}
        onLocateUser={noop}
        onResetBearing={noop}
      />
    );
    open();
    expect(screen.getByLabelText('Toggle bury mode')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});
