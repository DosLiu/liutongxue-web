import { lazy, Suspense, useState } from 'react';
import { TOOL_SHOWCASE_ITEMS, type ToolShowcaseItem } from '../constants/toolsShowcase';
import { MaintenanceTapeOverlay, ProjectCardMockup } from './ProjectCardMockup';
import './ToolsSection.css';

const SceneQrModal = lazy(() => import('./SceneQrModal'));

type ToolsSectionProps = {
  id?: string;
};

type ToolCardProps = {
  tool: ToolShowcaseItem;
  index: number;
  onOpenQr: (tool: ToolShowcaseItem) => void;
};

function ToolCard({ tool, index, onOpenQr }: ToolCardProps) {
  const isMaintenance = Boolean(tool.underMaintenance);
  const isPlaceholder = Boolean(tool.isPlaceholder);
  const reveal = {
    'data-reveal': 16,
    'data-threshold': 0.15,
    'data-delay': Math.min(index * 60, 160)
  };

  if (isPlaceholder) {
    return (
      <div
        className="tool-showcase-card tool-showcase-card--placeholder"
        aria-label="新项目占位框"
        {...reveal}
      >
        <span className="tool-placeholder-label">新作品酝酿中</span>
      </div>
    );
  }

  const cardClassName = `tool-showcase-card${isMaintenance ? ' tool-showcase-card--maintenance' : ''}`;
  const actionLabel = tool.actionLabel ?? '进入现场探索';
  const actionContent = (
    <>
      <span>{actionLabel}</span>
      <span className="tool-action-arrow" aria-hidden="true">
        {tool.isExternal ? '↗' : '›'}
      </span>
    </>
  );

  let footerAction = <span className="tool-card-footer-action">{actionContent}</span>;
  if (isMaintenance) {
    footerAction = (
      <span className="tool-card-footer-action tool-card-footer-action--disabled">
        内容整理中，暂未开放
      </span>
    );
  } else if (tool.qr) {
    footerAction = (
      <button
        type="button"
        className="tool-card-footer-action"
        aria-label={`${tool.label}：${actionLabel}`}
        aria-haspopup="dialog"
        onClick={() => onOpenQr(tool)}
      >
        {actionContent}
      </button>
    );
  } else if (tool.href) {
    footerAction = (
      <a
        href={tool.href}
        className="tool-card-footer-action"
        {...(tool.isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {actionContent}
      </a>
    );
  }

  const innerContent = (
    <>
      <div className="tool-card-mockup-wrapper">
        <ProjectCardMockup id={tool.id} underMaintenance={isMaintenance} />
      </div>

      <div className="tool-card-content">
        <div className="tool-card-meta-row">
          {tool.status ? (
            <span className={`tool-card-status${isMaintenance ? ' tool-card-status--maintenance' : ''}`}>
              <span className={`tool-status-dot${isMaintenance ? ' tool-status-dot--maintenance' : ''}`} />
              {tool.status}
            </span>
          ) : null}
          {tool.tag ? <span className="tool-card-tag">{tool.tag}</span> : null}
        </div>

        <h3 className="tool-card-title">{tool.label}</h3>

        {tool.description ? <p className="tool-card-description">{tool.description}</p> : null}

        <div className="tool-card-footer">{footerAction}</div>
      </div>
    </>
  );

  return (
    <article className={cardClassName} {...reveal}>
      {isMaintenance ? <div className="card-body-dimmed">{innerContent}</div> : innerContent}
      {isMaintenance ? <MaintenanceTapeOverlay /> : null}
    </article>
  );
}

export default function ToolsSection({ id }: ToolsSectionProps) {
  const [qrTool, setQrTool] = useState<ToolShowcaseItem | null>(null);
  const [hasLoadedQrModal, setHasLoadedQrModal] = useState(false);

  const handleOpenQr = (tool: ToolShowcaseItem) => {
    setHasLoadedQrModal(true);
    setQrTool(tool);
  };

  return (
    <>
      <section id={id} className="tools-showcase-section" aria-labelledby="tools-showcase-title">
        <div className="tools-showcase-container">
          <header
            className="tools-showcase-header"
            data-reveal="12"
            data-threshold="0.3"
          >
            <h2 id="tools-showcase-title" className="tools-showcase-title">
              案发现场
            </h2>
          </header>

          <div className="tools-showcase-grid">
            {TOOL_SHOWCASE_ITEMS.map((tool, index) => (
              <ToolCard key={tool.id} tool={tool} index={index} onOpenQr={handleOpenQr} />
            ))}
          </div>
        </div>
      </section>

      {hasLoadedQrModal ? (
        <Suspense fallback={null}>
          <SceneQrModal
            block={qrTool ? { title: qrTool.label, qr: qrTool.qr } : null}
            onClose={() => setQrTool(null)}
          />
        </Suspense>
      ) : null}
    </>
  );
}
