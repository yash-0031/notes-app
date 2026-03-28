export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
}

export interface Attachment {
    id: string;
    type: 'pdf' | 'image';
    name: string;
    url: string;
}

export interface Note {
    id: string;
    title: string;
    content: string;
    category: Category;
    isStarred: boolean;
    createdAt: string;
    updatedAt: string;
    attachments: Attachment[];
}

export type Category = 'Science' | 'Humanities' | 'Technology' | 'Arts' | 'Other';

export interface SharedNote {
    id: string;
    noteId: string;
    note: Note;
    sharedWith: User;
    sharedAt: string;
}

export type RootStackParamList = {
    Auth: undefined;
    MainTabs: undefined;
};

export type AuthStackParamList = {
    Login: undefined;
    SignUp: undefined;
};

export type MainTabsParamList = {
    Home: undefined;
    Favorites: undefined;
    AI: undefined;
    Shared: undefined;
    MoreOptions: undefined;
};

export type HomeStackParamList = {
    HomeScreen: undefined;
    CreateNote: { note?: Note };
};

export type FavoritesStackParamList = {
    FavoritesScreen: undefined;
    CreateNote: { note?: Note };
};

export type SharedStackParamList = {
    SharedNotes: undefined;
};