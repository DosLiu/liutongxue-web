export type BookshelfSkillDocument = {
  path: string;
  content: string;
};

export type BookshelfSkillSnapshot = {
  bookId: string;
  title: string;
  sha: string;
  source: 'api' | 'raw';
  documents: BookshelfSkillDocument[];
  stale?: boolean;
};

export type BookshelfCatalogBook = {
  bookId: string;
  title: string;
  fullTitle: string;
  author: string;
  category: string;
  domain: string;
  capabilityCount: number;
  files: readonly string[];
  optionalFiles: readonly string[];
  brief: string;
  aliases: readonly string[];
  strongTerms: readonly string[];
  sceneTerms: readonly string[];
  nonTriggers: readonly string[];
  allowPublicRawFallback: boolean;
};

export type BookshelfCatalog = {
  schemaVersion: number;
  source: 'builtin' | 'api' | 'raw' | 'remote';
  sha: string;
  stale?: boolean;
  books: readonly BookshelfCatalogBook[];
  bookMap: Readonly<Record<string, BookshelfCatalogBook>>;
};

export type BookshelfRouterLlmConfig = {
  enabled?: boolean;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  routerModel?: string;
  signal?: AbortSignal;
};

export type BookshelfSelectionResult = {
  bookIds: string[];
  strategy: 'catalog-only' | 'none' | 'local' | 'llm-triage' | 'local-fallback';
  scored: Array<{
    bookId: string;
    title: string;
    score: number;
    latestScore: number;
    explicitMatch: boolean;
  }>;
};

export declare const BOOKSHELF_SKILL_REPOSITORY: string;
export declare const BOOKSHELF_SKILL_BRANCH: string;
export declare const BOOKSHELF_INDEX_FILE: string;
export declare const BOOKSHELF_SKILL_BOOKS: Readonly<Record<string, BookshelfCatalogBook>>;
export declare function getBuiltinBookshelfCatalog(): BookshelfCatalog;
export declare function listBookshelfBookIds(catalog?: BookshelfCatalog): string[];
export declare function hasBookshelfBookSkill(bookId: string, catalog?: BookshelfCatalog): boolean;
export declare function getBookshelfBookSkillSource(bookId: string, catalog?: BookshelfCatalog): BookshelfCatalogBook | null;
export declare function parseBookshelfCatalogJson(rawText: string, meta?: { source?: string; sha?: string; stale?: boolean }): BookshelfCatalog;
export declare function loadBookshelfCatalog(token?: string): Promise<BookshelfCatalog>;
export declare function loadBookshelfBookSkill(bookId: string, token?: string, catalog?: BookshelfCatalog): Promise<BookshelfSkillSnapshot>;
export declare function loadBookshelfSkillsByIds(bookIds: readonly string[], token?: string, catalog?: BookshelfCatalog): Promise<BookshelfSkillSnapshot[]>;
export declare function loadAllBookshelfSkills(token?: string, catalog?: BookshelfCatalog): Promise<BookshelfSkillSnapshot[]>;
export declare function scoreBookshelfCatalogLocal(
  catalog: BookshelfCatalog,
  messages: ReadonlyArray<{ role: string; content: string }>
): {
  latestUser: string;
  scored: BookshelfSelectionResult['scored'];
};
export declare function selectBookshelfBooksForQuery(options?: {
  catalog?: BookshelfCatalog;
  messages?: ReadonlyArray<{ role: string; content: string }>;
  mode?: 'digital-human' | 'bookshelf';
  maxBooks?: number;
  llmConfig?: BookshelfRouterLlmConfig | null;
}): Promise<BookshelfSelectionResult>;
export declare function buildBookshelfCatalogIndexText(catalog?: BookshelfCatalog): string;
export declare function buildBookshelfSystemPrompt(
  bookId: string | undefined,
  snapshots: BookshelfSkillSnapshot[],
  catalog?: BookshelfCatalog
): string;
export declare function buildDigitalHumanBookshelfAppendix(
  snapshots: BookshelfSkillSnapshot[],
  catalog?: BookshelfCatalog
): string;
export declare function buildBookshelfBookFallbackPrompt(
  bookId: string | undefined,
  catalog?: BookshelfCatalog
): string;
