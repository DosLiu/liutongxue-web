import { Fragment, useEffect, useRef, useState } from 'react';
import { sitePaths } from '../../site';
import { BrandBotIcon, EditorBotIcon, GroupBotIcon, LeadBotIcon, WriterBotIcon } from './botIcons';
import {
  createInitialDemoConversations,
  DEMO_ATTACHMENTS,
  type AttachmentKey,
  type BotRoleKind,
  type DemoConversation,
  type DemoConversationId
} from './demoData';
import './LocalAiGroupPage.css';

type FilterMode = 'all' | 'group' | 'bot';

function RoleAvatar({ kind, sm = false }: { kind: BotRoleKind | 'group'; sm?: boolean }) {
  const sizeClass = sm ? ' lag-ava--sm' : '';
  const iconSize = sm ? 15 : 18;

  if (kind === 'group') {
    return (
      <span className={`lag-ava lag-ava--group${sizeClass}`} aria-hidden="true">
        <GroupBotIcon size={sm ? 16 : 20} />
      </span>
    );
  }
  if (kind === 'user') {
    return (
      <span className={`lag-ava lag-ava--user${sizeClass}`} aria-hidden="true">
        我
      </span>
    );
  }
  if (kind === 'writer') {
    return (
      <span className={`lag-ava lag-ava--writer${sizeClass}`} aria-hidden="true">
        <WriterBotIcon size={iconSize - 1} />
      </span>
    );
  }
  if (kind === 'editor') {
    return (
      <span className={`lag-ava lag-ava--editor${sizeClass}`} aria-hidden="true">
        <EditorBotIcon size={iconSize - 1} />
      </span>
    );
  }
  return (
    <span className={`lag-ava lag-ava--lead${sizeClass}`} aria-hidden="true">
      <LeadBotIcon size={iconSize} />
    </span>
  );
}

function renderMessageWithMentions(text: string) {
  const parts = text.split(/(@[\u4e00-\u9fa5A-Za-z0-9]+)/g);
  return parts.map((part, idx) =>
    part.startsWith('@') ? (
      <span key={idx} className="lag-mention">
        {part}
      </span>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    )
  );
}

export default function LocalAiGroupPage() {
  const [conversations, setConversations] = useState<Record<DemoConversationId, DemoConversation>>(() =>
    createInitialDemoConversations()
  );
  const [activeId, setActiveId] = useState<DemoConversationId>('group');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileInChat, setIsMobileInChat] = useState(true);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState<AttachmentKey | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);
  const [typingBot, setTypingBot] = useState<{ kind: BotRoleKind; name: string } | null>(null);
  const [searchShortcutHint, setSearchShortcutHint] = useState('Ctrl K');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const hasMountedStreamRef = useRef(false);
  const lastConvIdRef = useRef<DemoConversationId>('group');
  const sidebarRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const modalBackdropPointerDownRef = useRef(false);
  const replayTimersRef = useRef<number[]>([]);
  const replaySeqRef = useRef(0);

  // 切换明暗主题时同步浏览器状态栏 theme-color 与根底色，并在卸载时恢复原始值
  useEffect(() => {
    const bgColor = theme === 'dark' ? '#0f1012' : '#ffffff';
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const prevMetaTheme = metaTheme?.content ?? '';
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;

    if (metaTheme) metaTheme.content = bgColor;
    document.documentElement.style.backgroundColor = bgColor;
    document.body.style.backgroundColor = bgColor;

    return () => {
      if (metaTheme) metaTheme.content = prevMetaTheme;
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, [theme]);

  // PC 折叠侧栏、移动端切入对话后的隐藏侧栏，以及关闭态信息抽屉设置 inert，防止 Tab 聚焦到不可见控件
  useEffect(() => {
    const syncSidebarInert = () => {
      const sidebar = sidebarRef.current;
      if (!sidebar) return;
      const isMobileViewport = typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches;
      const shouldInert = isMobileViewport ? isMobileInChat : isSidebarCollapsed;
      if (shouldInert) sidebar.setAttribute('inert', '');
      else sidebar.removeAttribute('inert');
    };
    syncSidebarInert();
    window.addEventListener('resize', syncSidebarInert);
    return () => window.removeEventListener('resize', syncSidebarInert);
  }, [isMobileInChat, isSidebarCollapsed]);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (drawer) {
      if (!isInfoOpen) drawer.setAttribute('inert', '');
      else drawer.removeAttribute('inert');
    }
  }, [isInfoOpen]);

  // 附件预览弹窗焦点锁定、自动聚焦与关闭还回焦点
  useEffect(() => {
    if (!previewKey) return undefined;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modalCloseBtnRef.current?.focus();

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      event.preventDefault();
      modalCloseBtnRef.current?.focus();
    };
    document.addEventListener('keydown', handleTabKey);
    return () => {
      document.removeEventListener('keydown', handleTabKey);
      previouslyFocused?.focus();
    };
  }, [previewKey]);

  const activeConv = conversations[activeId];

  const clearReplayTimers = () => {
    for (const id of replayTimersRef.current) {
      window.clearTimeout(id);
    }
    replayTimersRef.current = [];
    setIsReplaying(false);
    setTypingBot(null);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        sidebarRef.current?.removeAttribute('inert');
        setIsSidebarCollapsed(false);
        setIsMobileInChat(false);
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      } else if (event.key === 'Escape') {
        if (previewKey) {
          setPreviewKey(null);
        } else if (isInfoOpen) {
          setIsInfoOpen(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isInfoOpen, previewKey]);

  useEffect(() => {
    return () => {
      for (const id of replayTimersRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
      setSearchShortcutHint('⌘ K');
    }
  }, []);

  useEffect(() => {
    if (!hasMountedStreamRef.current) {
      hasMountedStreamRef.current = true;
      lastConvIdRef.current = activeId;
      return;
    }
    const switchedConversation = lastConvIdRef.current !== activeId;
    lastConvIdRef.current = activeId;
    streamEndRef.current?.scrollIntoView({
      behavior: switchedConversation ? 'auto' : 'smooth',
      block: 'end'
    });
  }, [activeId, activeConv.messages.length, typingBot]);

  const handleSelectConversation = (id: DemoConversationId) => {
    clearReplayTimers();
    setActiveId(id);
    setIsMobileInChat(true);
    setConversations((prev) =>
      prev[id].unread === 0
        ? prev
        : {
            ...prev,
            [id]: { ...prev[id], unread: 0 }
          }
    );
  };

  const handleLoadEarlier = () => {
    setConversations((prev) => ({
      ...prev,
      [activeId]: { ...prev[activeId], hasMoreLoaded: true }
    }));
  };

  const handleResetDemo = () => {
    clearReplayTimers();
    const initial = createInitialDemoConversations();
    if (initial[activeId]) {
      initial[activeId] = { ...initial[activeId], unread: 0 };
    }
    setConversations(initial);
    setSearchQuery('');
    setFilterMode('all');
  };

  const handleRunReplay = () => {
    if (isReplaying) return;
    const targetId = activeId;
    const script = conversations[targetId].replayScript;
    setIsReplaying(true);

    let delay = 140;
    script.forEach((step, idx) => {
      if (step.sender !== 'user') {
        const typingId = window.setTimeout(() => {
          setTypingBot({ kind: step.sender, name: step.name });
        }, delay);
        replayTimersRef.current.push(typingId);
        delay += 880;
      }

      const msgId = window.setTimeout(() => {
        setTypingBot(null);
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        replaySeqRef.current += 1;
        const seq = replaySeqRef.current;

        setConversations((prev) => ({
          ...prev,
          [targetId]: {
            ...prev[targetId],
            time: timeStr,
            messages: [
              ...prev[targetId].messages,
              {
                ...step,
                id: `replay-${targetId}-${seq}`,
                time: timeStr
              }
            ]
          }
        }));

        if (idx === script.length - 1) {
          replayTimersRef.current = [];
          setIsReplaying(false);
        }
      }, delay);

      replayTimersRef.current.push(msgId);
      delay += 620;
    });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleConversations = (Object.values(conversations) as DemoConversation[]).filter((conv) => {
    if (filterMode !== 'all' && conv.type !== filterMode) return false;
    if (!normalizedQuery) return true;
    const haystack = `${conv.name} ${conv.subtitle} ${conv.members.map((m) => `${m.name} ${m.role}`).join(' ')}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const groupConvs = visibleConversations.filter((c) => c.type === 'group');
  const botConvs = visibleConversations.filter((c) => c.type === 'bot');
  const displayedMessages = activeConv.hasMoreLoaded
    ? [...activeConv.earlierMessages, ...activeConv.messages]
    : activeConv.messages;
  const previewAttachment = previewKey ? DEMO_ATTACHMENTS[previewKey] : null;

  const renderConvButton = (conv: DemoConversation) => {
    const lastMsg = conv.messages[conv.messages.length - 1];
    const previewText = lastMsg ? lastMsg.text.replace(/\n/g, ' ') : conv.subtitle;

    return (
      <button
        key={conv.id}
        type="button"
        className={`lag-conv-item${conv.id === activeId ? ' is-active' : ''}`}
        onClick={() => handleSelectConversation(conv.id)}
      >
        <RoleAvatar kind={conv.type === 'group' ? 'group' : 'lead'} />
        <div className="lag-conv-item__body">
          <div className="lag-conv-item__top">
            <span className="lag-conv-item__name">{conv.name}</span>
            <span className="lag-conv-item__time">{conv.time}</span>
          </div>
          <div className="lag-conv-item__sub">
            <span className="lag-conv-item__preview">{previewText}</span>
            {conv.unread > 0 ? <span className="lag-unread">{conv.unread}</span> : null}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className={`lag-page${isMobileInChat ? ' is-mobile-chat' : ''}`} data-theme={theme}>
      {/* Left Sidebar */}
      <aside
        ref={sidebarRef}
        className={`lag-sidebar${isSidebarCollapsed ? ' is-collapsed' : ''}${isSearchFocused ? ' is-searching' : ''}`}
        aria-label="本地AI群组会话列表"
      >
        <div className="lag-sidebar__nav-row">
          <a href={sitePaths.scene} className="lag-back-link" aria-label="返回案发现场">
            <span className="lag-back-chevron" aria-hidden="true">
              ‹
            </span>
            <span>案发现场</span>
          </a>

          <button
            type="button"
            className="lag-icon-btn lag-desktop-collapse-btn"
            onClick={() => setIsSidebarCollapsed(true)}
            title="收起侧边栏"
            aria-label="收起侧边栏"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <line x1="9" y1="4" x2="9" y2="20" />
            </svg>
          </button>
        </div>

        <div className="lag-sidebar__top">
          <div className="lag-brand">
            <span className="lag-brand__icon">
              <BrandBotIcon size={15} />
            </span>
            <h1 className="lag-brand__name" style={{ margin: 0 }}>
              本地AI群组
            </h1>
            <span className="lag-brand__pill">只读演示</span>
          </div>
        </div>

        <div className="lag-search">
          <svg
            className="lag-search__icon"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            enterKeyHint="search"
            className="lag-search__input"
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索会话或成员"
            aria-label="搜索会话或成员"
          />
          <span className="lag-search__kbd" aria-hidden="true">
            {searchShortcutHint}
          </span>
        </div>

        <div className="lag-tabs" role="tablist" aria-label="筛选会话类型">
          {(
            [
              ['all', '全部'],
              ['group', '群聊'],
              ['bot', 'Bot']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filterMode === key}
              className={`lag-tab${filterMode === key ? ' is-active' : ''}`}
              onClick={() => setFilterMode(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="lag-conv-list">
          {groupConvs.length > 0 ? (
            <>
              <div className="lag-group-head">
                <span>⌄ 群聊</span>
                <span>{groupConvs.length}</span>
              </div>
              {groupConvs.map(renderConvButton)}
            </>
          ) : null}

          {botConvs.length > 0 ? (
            <>
              <div className="lag-group-head">
                <span>⌄ Bot</span>
                <span>{botConvs.length}</span>
              </div>
              {botConvs.map(renderConvButton)}
            </>
          ) : null}

          {groupConvs.length === 0 && botConvs.length === 0 ? (
            <div className="lag-empty-search">没有匹配的会话或成员</div>
          ) : null}
        </div>

        <div className="lag-sidebar__footer">
          <div className="lag-host-row">
            <span className="lag-host-status">
              <span className="lag-host-dot" aria-hidden="true" />
              本地主机已连接
            </span>
            <button
              type="button"
              className="lag-icon-btn"
              onClick={handleResetDemo}
              title="重置演示记录"
              aria-label="重置演示记录"
              style={{ width: 24, height: 24 }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>

          <div className="lag-user-row">
            <div className="lag-user-meta">
              <RoleAvatar kind="user" sm />
              <div>
                <div className="lag-user-name">网页访客 · 只读</div>
                <div className="lag-user-role">本地私有架构演示</div>
              </div>
            </div>

            <button
              type="button"
              className="lag-icon-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
              aria-label={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
            >
              {theme === 'dark' ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>

          <div className="lag-ver">Local Private Host · v0.4.7</div>
        </div>
      </aside>

      {/* Main Chat Pane */}
      <main className="lag-main" aria-label={`${activeConv.name} 对话演示`}>
        <header className="lag-header">
          <div className="lag-header__left">
            <button
              type="button"
              className="lag-icon-btn lag-mobile-list-btn"
              onClick={() => setIsMobileInChat(false)}
              title="返回会话列表"
              aria-label="返回会话列表"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {isSidebarCollapsed ? (
              <>
                <button
                  type="button"
                  className="lag-icon-btn lag-desktop-only"
                  onClick={() => setIsSidebarCollapsed(false)}
                  title="展开侧边栏"
                  aria-label="展开侧边栏"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="3" />
                    <line x1="9" y1="4" x2="9" y2="20" />
                  </svg>
                </button>
                <a href={sitePaths.scene} className="lag-back-link lag-desktop-only" aria-label="返回案发现场">
                  <span className="lag-back-chevron" aria-hidden="true">
                    ‹
                  </span>
                  <span>案发现场</span>
                </a>
              </>
            ) : null}
          </div>

          <button
            type="button"
            className="lag-pane-pill"
            onClick={() => setIsInfoOpen((prev) => !prev)}
            aria-expanded={isInfoOpen}
            title="查看成员分工、本地知识库与部署架构"
          >
            <RoleAvatar kind={activeConv.type === 'group' ? 'group' : 'lead'} sm />
            <span className="lag-pane-pill__name">{activeConv.name}</span>
            <span className="lag-pane-pill__sub">
              {activeConv.type === 'group' ? `${activeConv.members.length} 人` : '独立 Bot'}
            </span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" style={{ opacity: 0.55, flexShrink: 0 }} aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <line x1="15" y1="4" x2="15" y2="20" />
            </svg>
          </button>

          <button
            type="button"
            className="lag-replay-btn"
            onClick={handleRunReplay}
            disabled={isReplaying}
          >
            <span aria-hidden="true">▶</span>
            <span className="lag-replay-btn__full">
              {activeConv.type === 'group' ? '演示一轮群聊派活' : '演示主管 1v1 派单'}
            </span>
            <span className="lag-replay-btn__short" aria-hidden="true">
              {activeConv.type === 'group' ? '演示派活' : '演示派单'}
            </span>
          </button>
        </header>

        <div className="lag-stream">
          <div className="lag-stream-inner">
            <div className="lag-load-more">
              {!activeConv.hasMoreLoaded ? (
                <button type="button" className="lag-load-more__btn" onClick={handleLoadEarlier}>
                  加载更早消息
                </button>
              ) : (
                <span className="lag-load-more__done">已展示全部本地演示记录</span>
              )}
              <div className="lag-date-divider">今天</div>
            </div>

            {displayedMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              const att = msg.attachment ? DEMO_ATTACHMENTS[msg.attachment] : null;

              return (
                <article key={msg.id} className={`lag-msg ${isUser ? 'lag-msg--user' : 'lag-msg--bot'}`}>
                  {!isUser ? <RoleAvatar kind={msg.sender} sm /> : null}
                  <div className="lag-msg__col">
                    <div className="lag-msg__meta">
                      <span className={`lag-msg__sender${isUser ? '' : ` lag-msg__sender--${msg.sender}`}`}>
                        {msg.name}
                      </span>
                      {msg.role ? <span className="lag-role-tag">{msg.role}</span> : null}
                      <span>{msg.time}</span>
                    </div>

                    <div className="lag-bubble">{renderMessageWithMentions(msg.text)}</div>

                    {att ? (
                      <button
                        type="button"
                        className="lag-att-chip"
                        onClick={() => setPreviewKey(att.key)}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                        <span className="lag-att-chip__name">{att.name}</span>
                        <span>· {att.badge}</span>
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}

            {typingBot ? (
              <div className="lag-typing" aria-live="polite">
                <RoleAvatar kind={typingBot.kind} sm />
                <span>{typingBot.name} 正在输入</span>
                <span className="lag-typing__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            ) : null}

            <div ref={streamEndRef} aria-hidden="true" />
          </div>
        </div>

        <footer className="lag-footer">
          <div className="lag-lock-bar">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <strong>此会话网页只读</strong>
            <span className="lag-lock-sep" aria-hidden="true">
              |
            </span>
            <span>仅展示本地主机部署的交互体验，不支持发送消息或下载附件。</span>
          </div>
        </footer>
      </main>

      {/* Mobile Info Drawer Scrim */}
      {isInfoOpen ? (
        <div
          className="lag-drawer-backdrop"
          aria-hidden="true"
          onClick={() => setIsInfoOpen(false)}
        />
      ) : null}

      {/* Right Group & Knowledge Base Drawer */}
      <aside ref={drawerRef} className={`lag-drawer${isInfoOpen ? ' is-open' : ''}`} aria-label="成员与本地知识库信息">
        <div className="lag-drawer__inner">
          <div className="lag-drawer__head">
            <span>{activeConv.type === 'group' ? '群聊成员与知识库' : 'Bot 运行信息'}</span>
            <button
              type="button"
              className="lag-icon-btn"
              onClick={() => setIsInfoOpen(false)}
              aria-label="关闭信息抽屉"
            >
              ✕
            </button>
          </div>

          <div className="lag-info-card">
            <div className="lag-info-card__label">成员分工（{activeConv.members.length}）</div>
            {activeConv.members.map((member) => (
              <div key={member.name} className="lag-member-row">
                <RoleAvatar kind={member.kind} sm />
                <div>
                  <div className="lag-member-name">{member.name}</div>
                  <div className="lag-member-role">{member.role}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="lag-info-card">
            <div className="lag-info-card__label">已挂载本地知识库（点击可预览）</div>
            {activeConv.knowledgeKeys.map((key) => {
              const item = DEMO_ATTACHMENTS[key];
              return (
                <button
                  key={key}
                  type="button"
                  className="lag-att-chip"
                  style={{ width: '100%', justifyContent: 'flex-start' }}
                  onClick={() => setPreviewKey(key)}
                >
                  <span className="lag-att-chip__name">{item.name}</span>
                </button>
              );
            })}
            <p className="lag-info-note" style={{ margin: 0 }}>
              本地目录即知识库，改完保存即时生效，多 Bot 共享上下文并支持成果回流沉淀。
            </p>
          </div>

          <div className="lag-info-card">
            <div className="lag-info-card__label">部署架构</div>
            <ul className="lag-arch-list">
              <li>本地主机：客户端、知识库与会话留存本机</li>
              <li>模型推理：仅将命中上下文直连云端大模型 API</li>
              <li>网页状态：1:1 只读演示，不连接真实本地主机</li>
            </ul>
          </div>
        </div>
      </aside>

      {/* Read-Only Attachment / Knowledge Base Modal */}
      {previewAttachment ? (
        <div
          className="lag-modal-mask"
          role="dialog"
          aria-modal="true"
          aria-label={previewAttachment.name}
          onPointerDown={(e) => {
            modalBackdropPointerDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (modalBackdropPointerDownRef.current && e.target === e.currentTarget) setPreviewKey(null);
            modalBackdropPointerDownRef.current = false;
          }}
        >
          <div className="lag-modal">
            <div className="lag-modal__head">
              <span className="lag-modal__title">{previewAttachment.name}</span>
              <button
                ref={modalCloseBtnRef}
                type="button"
                className="lag-icon-btn"
                onClick={() => setPreviewKey(null)}
                aria-label="关闭预览"
              >
                ✕
              </button>
            </div>
            <pre className="lag-modal__body">{previewAttachment.content}</pre>
            <div className="lag-modal__foot">
              <span>🔒 仅支持只读预览（网页演示模式不可下载）</span>
              <span className="lag-modal__ok">本地知识库 / 演示文档</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
