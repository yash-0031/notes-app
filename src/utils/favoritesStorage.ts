import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY_PREFIX = 'noteshare_favorites';
let activeScope = 'guest';

function getFavoritesKey() {
  return `${FAVORITES_KEY_PREFIX}:${activeScope}`;
}

export const favoritesStorage = {
  setScope(scope?: string | null) {
    activeScope = scope?.trim() || 'guest';
  },
  async getFavorites(): Promise<string[]> {
    const data = await AsyncStorage.getItem(getFavoritesKey());
    return data ? (JSON.parse(data) as string[]) : [];
  },
  async addFavorite(noteId: string): Promise<void> {
    const favorites = await this.getFavorites();
    if (!favorites.includes(noteId)) {
      favorites.push(noteId);
      await AsyncStorage.setItem(getFavoritesKey(), JSON.stringify(favorites));
    }
  },
  async removeFavorite(noteId: string): Promise<void> {
    const favorites = await this.getFavorites();
    const updated = favorites.filter((id) => id !== noteId);
    await AsyncStorage.setItem(getFavoritesKey(), JSON.stringify(updated));
  },
  async isFavorite(noteId: string): Promise<boolean> {
    const favorites = await this.getFavorites();
    return favorites.includes(noteId);
  },
  async toggleFavorite(noteId: string): Promise<boolean> {
    const favorite = await this.isFavorite(noteId);
    if (favorite) {
      await this.removeFavorite(noteId);
      return false;
    }

    await this.addFavorite(noteId);
    return true;
  },
};

export default favoritesStorage;
