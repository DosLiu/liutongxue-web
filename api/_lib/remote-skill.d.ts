import type { FigureChatId } from './figure-chat.js';

export type RemoteFigureSkillSource = {
  readonly figureId: FigureChatId;
  readonly displayName: string;
  readonly repository: string;
  readonly branch: string;
  readonly files: readonly string[];
  readonly optionalFiles?: readonly string[];
  readonly allowPublicRawFallback: boolean;
};

export type RemoteFigureSkillSnapshot = {
  sha: string;
  source: 'api' | 'raw';
  documents: { path: string; content: string }[];
  stale?: boolean;
};

export const REMOTE_FIGURE_SKILL_SOURCES: Readonly<Partial<Record<FigureChatId, RemoteFigureSkillSource>>>;
export function hasRemoteFigureSkill(figureId: string): boolean;
export function getRemoteFigureSkillSource(figureId: string): RemoteFigureSkillSource | null;
export function sanitizeRemoteSkillMarkdown(raw: string): string;
export function loadRemoteFigureSkill(figureId: string, token?: string): Promise<RemoteFigureSkillSnapshot>;
export function buildRemoteFigureSkillSystemPrompt(figureId: string, snapshot: RemoteFigureSkillSnapshot): string;
