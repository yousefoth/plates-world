export type TabName = 'home' | 'search' | 'add' | 'favorites' | 'chats' | 'profile';
export type Route = { name: string; params?: any };

export type Nav = {
  tab: (t: TabName) => void;
  push: (name: string, params?: any) => void;
  back: () => void;
};
