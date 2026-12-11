import { lazy, Suspense, useState } from 'react';
import { m } from 'motion/react';
import { TOOL_SHOWCASE_ITEMS, type ToolShowcaseItem } from '../constants/toolsShowcase';
import { APPLE_SPRING_DEFAULT } from '../motion';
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

  const revealInitial = { y: 16 };
  const revealInView = { y: 0 };
  const revealTransition = { ...APPLE_SPRING_DEFAULT, delay: Math.min(index * 0.06, 0.16) };

  if (isPlaceholder) {
    return (
      <m.div
        className="tool-showcase-card tool-showcase-card--placeholder"
        aria-label="新项目占位框"
        initial={revealInitial}
        whileInView={revealInView}
        viewport={{ once: true, amount: 0.15 }}
        transition={revealTransition}
      >
        <span className="tool-placeholder-label">新作品酝酿中</span>
      </m.div>
    );
  }

  const cardClassName = `tool-showcase-card${isMaintenance ? ' tool-showcase-card--maintenance' : ''}`;
  const actionLabel = tool.actionLabel ?? '进入现场探索';
  const actionArrow = tool.isExternal ? '↗' : '›';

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

        {isMaintenance ? (
          <div className="tool-card-footer-action tool-card-footer-action--disabled">
            <span>内容整理中，暂未开放</span>
          </div>
        ) : (
          <div className="tool-card-footer-action">
            <span>{actionLabel}</span>
            <span className="tool-action-arrow" aria-hidden="true">
              {actionArrow}
            </span>
          </div>
        )}
      </div>
    </>
  );

  if (!isMaintenance && tool.qr) {
    return (
      <m.article
        className={`${cardClassName} tool-showcase-card--interactive`}
        initial={revealInitial}
        whileInView={revealInView}
        viewport={{ once: true, amount: 0.15 }}
        transition={revealTransition}
      >
        {innerContent}
        <button
          type="button"
          className="tool-card-stretched-btn"
          aria-label={`${tool.label}：${actionLabel}`}
          aria-haspopup="dialog"
          onClick={() => onOpenQr(tool)}
        />
      </m.article>
    );
  }

  if (isMaintenance || !tool.href) {
    return (
      <m.div
        className={cardClassName}
        initial={revealInitial}
        whileInView={revealInView}
        viewport={{ once: true, amount: 0.15 }}
        transition={revealTransition}
      >
        {isMaintenance ? <div className="card-body-dimmed">{innerContent}</div> : innerContent}
        {isMaintenance ? <MaintenanceTapeOverlay /> : null}
      </m.div>
    );
  }

  return (
    <m.a
      href={tool.href}
      className={cardClassName}
      {...(tool.isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      initial={revealInitial}
      whileInView={revealInView}
      viewport={{ once: true, amount: 0.15 }}
      transition={revealTransition}
    >
      {innerContent}
    </m.a>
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
          <m.header
            className="tools-showcase-header"
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={APPLE_SPRING_DEFAULT}
          >
            <h2 id="tools-showcase-title" className="tools-showcase-title">
              案发现场
            </h2>
          </m.header>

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
