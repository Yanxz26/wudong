import { create } from 'zustand';
import { message } from 'antd';
import { collectHomestay, uncollectHomestay } from '@api/lodging';

const MOCK_USER_ID = 1;
const STORAGE_KEY = 'wudong_favorites';

/** 从 localStorage 读取收藏列表 */
function loadFavorites(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** 持久化到 localStorage */
function saveFavorites(ids: number[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

interface FavoriteState {
  /** 已收藏的民宿ID集合 */
  favorites: Set<number>;

  /** 是否已加载 */
  loaded: boolean;

  /** 初始化 */
  init: () => void;

  /** 切换收藏状态 */
  toggle: (homestayId: number) => Promise<void>;

  /** 是否已收藏 */
  isFavorite: (homestayId: number) => boolean;
}

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  favorites: new Set(),
  loaded: false,

  init: () => {
    if (get().loaded) return;
    const ids = loadFavorites();
    set({ favorites: new Set(ids), loaded: true });
  },

  toggle: async (homestayId: number) => {
    const { favorites } = get();
    const isFav = favorites.has(homestayId);

    try {
      if (isFav) {
        await uncollectHomestay(MOCK_USER_ID, homestayId);
        favorites.delete(homestayId);
        message.success('已取消收藏');
      } else {
        await collectHomestay(MOCK_USER_ID, homestayId);
        favorites.add(homestayId);
        message.success('收藏成功 ❤️');
      }
      const newSet = new Set(favorites);
      saveFavorites(Array.from(newSet));
      set({ favorites: newSet });
    } catch {
      message.error('操作失败，请稍后重试');
    }
  },

  isFavorite: (homestayId: number) => {
    return get().favorites.has(homestayId);
  },
}));
