/**
 * Location Store
 *
 * 전역 위치 상태 관리
 * - 사용자 현재 위치 (한 번만 요청, 전역 공유)
 * - 위치 권한 상태
 * - 역지오코딩 결과 (국가 정보)
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ============================================
// Types
// ============================================

export interface UserLocation {
  lat: number;
  lng: number;
  country?: string;
}

export interface LocationState {
  /** 사용자 현재 위치 */
  userLocation: UserLocation | null;
  /** 위치 로딩 중 */
  isLoading: boolean;
  /** 위치 권한 있음 */
  hasPermission: boolean | null; // null = 아직 확인 안함
  /** 위치 권한 거부됨 */
  isDenied: boolean;
  /** 마지막 업데이트 시간 */
  lastUpdated: number | null;
}

interface LocationActions {
  /** 현재 위치 가져오기 (geolocation API) */
  fetchLocation: () => Promise<void>;
  /** 위치 수동 설정 */
  setLocation: (location: UserLocation | null) => void;
  /** 권한 상태만 체크 (위치 요청 없이) */
  checkPermission: () => Promise<void>;
  /** 상태 초기화 */
  reset: () => void;
}

type LocationStore = LocationState & LocationActions;

// ============================================
// Initial State
// ============================================

const initialState: LocationState = {
  userLocation: null,
  isLoading: false,
  hasPermission: null,
  isDenied: false,
  lastUpdated: null
};

// ============================================
// 역지오코딩 헬퍼
// ============================================

async function reverseGeocodeCountry(
  lat: number,
  lng: number
): Promise<string | undefined> {
  try {
    const response = await fetch(
      `/api/places/reverse-geocode?lat=${lat}&lng=${lng}&language=en`
    );
    if (response.ok) {
      const data = await response.json();
      return data.addressComponents?.country;
    }
  } catch {
    // 국가 정보 없어도 위치는 사용 가능
  }
  return undefined;
}

// ============================================
// Store
// ============================================

export const useLocationStore = create<LocationStore>()(
  devtools(
    (set, get) => ({
      // State
      ...initialState,

      // Actions
      fetchLocation: async () => {
        // 이미 로딩 중이면 스킵
        if (get().isLoading) return;

        // 5분 이내에 가져온 위치가 있으면 재사용
        const { lastUpdated, userLocation } = get();
        if (lastUpdated && userLocation) {
          const fiveMinutes = 5 * 60 * 1000;
          if (Date.now() - lastUpdated < fiveMinutes) {
            return;
          }
        }

        // Geolocation 지원 체크
        if (!navigator.geolocation) {
          set({ hasPermission: false, isDenied: true }, false, 'noGeolocation');
          return;
        }

        set({ isLoading: true }, false, 'fetchLocation/start');

        return new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;

              // 역지오코딩으로 국가 정보 가져오기
              const country = await reverseGeocodeCountry(latitude, longitude);

              set(
                {
                  userLocation: { lat: latitude, lng: longitude, country },
                  isLoading: false,
                  hasPermission: true,
                  isDenied: false,
                  lastUpdated: Date.now()
                },
                false,
                'fetchLocation/success'
              );
              resolve();
            },
            (error) => {
              const isDenied = error.code === error.PERMISSION_DENIED;
              set(
                {
                  isLoading: false,
                  hasPermission: !isDenied,
                  isDenied
                },
                false,
                'fetchLocation/error'
              );
              resolve();
            },
            {
              enableHighAccuracy: false,
              timeout: 5000,
              maximumAge: 300000 // 5분 캐시
            }
          );
        });
      },

      setLocation: (location) =>
        set(
          {
            userLocation: location,
            lastUpdated: location ? Date.now() : null
          },
          false,
          'setLocation'
        ),

      checkPermission: async () => {
        if (!navigator.permissions) {
          // permissions API 미지원 시 geolocation 직접 확인
          set(
            { hasPermission: !!navigator.geolocation },
            false,
            'checkPermission/fallback'
          );
          return;
        }

        try {
          const result = await navigator.permissions.query({
            name: 'geolocation'
          });
          const granted = result.state === 'granted';
          const denied = result.state === 'denied';

          set(
            {
              hasPermission: granted,
              isDenied: denied
            },
            false,
            'checkPermission'
          );

          // 이미 권한이 있으면 위치도 가져오기
          if (granted) {
            get().fetchLocation();
          }
        } catch {
          // 권한 API 실패 시 그냥 넘어감
        }
      },

      reset: () => set(initialState, false, 'reset')
    }),
    { name: 'LocationStore' }
  )
);

// ============================================
// Selector Hooks (성능 최적화)
// ============================================

export const useUserLocation = () => useLocationStore((s) => s.userLocation);

export const useLocationLoading = () => useLocationStore((s) => s.isLoading);

export const useLocationPermission = () =>
  useLocationStore((s) => s.hasPermission);

export const useLocationDenied = () => useLocationStore((s) => s.isDenied);
