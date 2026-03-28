import { Note, User, SharedNote } from '../types'

export const mockCurrentUser: User = {
    id: '1',
    name: 'Alex Jhonson',
    email: 'alex.jhonson@example.com',
    avatar: 'https://i.pravatar.cc/150?img=12',
};

export const mockUsers: User[] = [
    mockCurrentUser,
    {
        id: '2',
        name: 'Sarah Williams',
        email: 'sarah.w@example.com',
        avatar: 'https://i.pravatar.cc/150?img=5',
    },

    {
        id: '3',
        name: 'Mike Chen',
        email: 'mike.chen@example.com',
        avatar: 'https://i.pravatar.cc/150?img=8',
    },
];

export const mockNotes: Note[] = [
    {
        id: '1',
        title: 'Organic Chemistry - Chapter 3',
        content: 'Organic compounds contain carbon atoms bonded together. The main types of hydrocarbons are alkanes, alkenes, and alkynes.\n\nAlkanes are saturated hydrocarbons with single bonds only. The general formula is CnH2n+2.\n\nAlkenes have double bonds between carbon atoms, while alkynes have triple bonds.',
        category: 'Science',
        isStarred: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        attachments: [],
    },

    {
        id: '2',
        title: 'World History - Renaissance Period',
        content: 'The Renaissance was a period of cultural, artistic, political and economic "rebirth" following the Middle Ages.\n\nKey characteristics:\n- Humanism: Focus on human potential and achievements\n- Art: Realistic paintings and sculptures\n- Science: Scientific method and discoveries\n- Literature: Vernacular languages instead of Latin',
        category: 'Humanities',
        isStarred: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        attachments: [],
    },

    {
        id: '3',
        title: 'React Hooks Basics',
        content: 'React Hooks are functions that let you use state and other React features in functional components.\n\nCommon Hooks:\n- useState: For managing state\n- useEffect: For side effects\n- useContext: For accessing context\n- useReducer: For complex state logic\n- useCallback: For memoizing functions\n- useMemo: For memoizing values',
        category: 'Technology',
        isStarred: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        attachments: [
            {
                id: 'att1',
                type: 'pdf',
                name: 'React Hooks Cheat Sheet.pdf',
                url: 'https://example.com/react-hooks.pdf',
            },
        ],
    },

    {
        id: '4',
        title: 'Art Appreciation - Impressionism',
        content: 'Impressionism is a 19th-century art movement characterized by relatively small, thin, yet visible brush strokes.\n\nFamous Impressionist artists:\n- Claude Monet\n- Pierre-Auguste Renoir\n- Edgar Degas\n- Camille Pissarro\n\nKey features: Light and color, outdoor scenes, everyday subjects',
        category: 'Arts',
        isStarred: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        attachments: [],
    },

    {
        id: '5',
        title: 'Physics - Newton\'s Laws of Motion',
        content: 'Newton\'s three laws of motion:\n\n1. First Law (Law of Inertia): An object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force.\n\n2. Second Law (F=ma): The acceleration of an object is directly proportional to net force acting on it and inversely proportional to its mass.\n\n3. Third Law (Action-Reaction): For every action, there is an equal and opposite reaction.',
        category: 'Science',
        isStarred: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
        attachments: [],
    },

    {
        id: '6',
        title: 'Philosophy - Ethics and Morality',
        content: 'Ethics is the branch of philosophy that deals with questions of morality, concepts of good and bad, right and wrong, virtue and vice.\n\nMajor ethical theories:\n- Utilitarianism (Jeremy Bentham, John Stuart Mill)\n- Deontology (Immanuel Kant)\n- Virtue Ethics (Aristotle)\n- Social Contract Theory (Thomas Hobbes, John Locke)',
        category: 'Humanities',
        isStarred: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        attachments: [],
    },

    {
        id: '7',
        title: 'JavaScript ES6+ Features',
        content: 'Modern JavaScript features:\n\n- Arrow functions: () => {}\n- Template literals: `Hello ${name}`\n- Destructuring: const { name } = obj\n- Spread operator: [...arr]\n- Classes and inheritance\n- Modules: import/export\n- Async/await\n- Promises',
        category: 'Technology',
        isStarred: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
        attachments: [],
    },
];

export const mockSharedNotes: SharedNote[] = [
    {
        id: 'shared1',
        noteId: '1',
        note: mockNotes[0],
        sharedWith: mockUsers[1],
        sharedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },

    {
        id: 'shared2',
        noteId: '3',
        note: mockNotes[2],
        sharedWith: mockUsers[2],
        sharedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    },
];

export const getNotesByCategory = (category: string): Note[] => {
    return mockNotes.filter(note => note.category === category);
};

export const getStarredNotes = (): Note[] => {
    return mockNotes.filter(note => note.isStarred);
};

export const searchNotes = (query: string): Note[] => {
    const lowerQuery = query.toLowerCase();
    return mockNotes.filter(
        note =>
            note.title.toLowerCase().includes(lowerQuery) ||
            note.content.toLowerCase().includes(lowerQuery)
    );
};

export const formatTimestamp = (timestamp: string): string => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();

    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
};