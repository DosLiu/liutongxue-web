import {
  buildElonMuskMockReply,
  buildSteveJobsMockReply,
  buildTuringMockReply,
  buildVonNeumannMockReply,
  buildZhangYimingMockReply,
  resolveFigureChatServiceStatus,
  type FigureChatApiResponse,
  type FigureChatId,
  type FigureChatMode,
  type FigureChatResolvedStatus,
  type FigureChatRole,
  type FigureChatServiceStatus,
  type FigureDirectReply,
  type IncomingMessage,
  type RequestBody
} from './core';

export type {
  FigureChatApiResponse,
  FigureChatId,
  FigureChatMode,
  FigureChatResolvedStatus,
  FigureChatRole,
  FigureChatServiceStatus,
  FigureDirectReply,
  IncomingMessage,
  RequestBody
};

export type FigureChatConfig = {
  id: FigureChatId;
  title: string;
  assistantLabel: string;
  panelAriaLabel: string;
  storageKey: string;
  legacyStorageKeys?: string[];
  freeLimit: number;
  buildMockReply: (message: string) => string;
};

const FIGURE_CHAT_FREE_LIMIT = 5;
const FIGURE_CHAT_SHARED_STORAGE_KEY = 'liutongxue-figure-chat-remaining';

const figureChatConfigs: Record<FigureChatId, FigureChatConfig> = {
  'liu-dongsheng': {
    id: 'liu-dongsheng',
    title: '刘同学的数字分身',
    assistantLabel: '刘同学的 AI 分身',
    panelAriaLabel: '刘同学数字分身对话区域',
    storageKey: FIGURE_CHAT_SHARED_STORAGE_KEY,
    freeLimit: FIGURE_CHAT_FREE_LIMIT,
    buildMockReply: () => '数字分身暂时无法连接，请稍后再试。'
  },
  'steve-jobs': {
    id: 'steve-jobs',
    title: '乔布斯',
    assistantLabel: '虚拟乔布斯',
    panelAriaLabel: '虚拟乔布斯对话区域',
    storageKey: FIGURE_CHAT_SHARED_STORAGE_KEY,
    legacyStorageKeys: ['liutongxue-jobs-chat-remaining'],
    freeLimit: FIGURE_CHAT_FREE_LIMIT,
    buildMockReply: buildSteveJobsMockReply
  },
  'elon-musk': {
    id: 'elon-musk',
    title: '马斯克',
    assistantLabel: '虚拟马斯克',
    panelAriaLabel: '虚拟马斯克对话区域',
    storageKey: FIGURE_CHAT_SHARED_STORAGE_KEY,
    legacyStorageKeys: ['liutongxue-elon-musk-chat-remaining'],
    freeLimit: FIGURE_CHAT_FREE_LIMIT,
    buildMockReply: buildElonMuskMockReply
  },
  'zhang-yiming': {
    id: 'zhang-yiming',
    title: '张一鸣',
    assistantLabel: '虚拟张一鸣',
    panelAriaLabel: '虚拟张一鸣对话区域',
    storageKey: FIGURE_CHAT_SHARED_STORAGE_KEY,
    legacyStorageKeys: ['liutongxue-zhang-yiming-chat-remaining'],
    freeLimit: FIGURE_CHAT_FREE_LIMIT,
    buildMockReply: buildZhangYimingMockReply
  },
  'john-von-neumann': {
    id: 'john-von-neumann',
    title: '冯·诺依曼',
    assistantLabel: '虚拟冯·诺依曼',
    panelAriaLabel: '虚拟冯·诺依曼对话区域',
    storageKey: FIGURE_CHAT_SHARED_STORAGE_KEY,
    freeLimit: FIGURE_CHAT_FREE_LIMIT,
    buildMockReply: buildVonNeumannMockReply
  },
  'alan-turing': {
    id: 'alan-turing',
    title: '图灵',
    assistantLabel: '虚拟图灵',
    panelAriaLabel: '虚拟图灵对话区域',
    storageKey: FIGURE_CHAT_SHARED_STORAGE_KEY,
    freeLimit: FIGURE_CHAT_FREE_LIMIT,
    buildMockReply: buildTuringMockReply
  }
};

export const getFigureChatConfig = (id: FigureChatId) => figureChatConfigs[id];

export {
  buildElonMuskMockReply,
  buildSteveJobsMockReply,
  buildTuringMockReply,
  buildVonNeumannMockReply,
  buildZhangYimingMockReply,
  resolveFigureChatServiceStatus
};
