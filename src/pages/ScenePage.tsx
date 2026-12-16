import { lazy, Suspense, useState } from 'react';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import { MaintenanceTapeOverlay, ProjectCardMockup } from '../components/ProjectCardMockup';
import { SCENE_PROJECT_CARDS, type SceneProjectCard } from '../constants/sceneProjects';
import { getSceneLogPreview } from '../data/scene/catalog';
import { sitePaths } from '../site';
import './ScenePage.css';

const SceneQrModal = lazy(() => import('../components/SceneQrModal'));

const archiveLogPreviews = [
  getSceneLogPreview('blogOps', '2026-03-13'),
  getSceneLogPreview('digitalResident', '2026-03-21'),
  getSceneLogPreview('siteOps', '2026-04-03')
].filter((log) => log !== undefined);

function SceneWorkLogsPreview() {
  return (
    <div className="tool-mockup tool-mockup--browser scene-work-logs-preview" aria-hidden="true">
      <div className="mockup-window-bar">
        <div className="mockup-traffic-lights">
          <span className="mockup-dot mockup-dot--red" />
          <span className="mockup-dot mockup-dot--yellow" />
          <span className="mockup-dot mockup-dot--green" />
        </div>
        <div className="mockup-browser-url">
          <span>{sitePaths.sceneAiLogs}</span>
        </div>
      </div>
      <ol className="scene-work-logs-preview__list">
        {archiveLogPreviews.map((log) => (
          <li key={log.id}>
            <time dateTime={log.publishedAt}>{log.publishedAt.slice(5).replace('-', '.')}</time>
            <span>{log.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

type ProjectCardProps = {
  card: SceneProjectCard;
  index: number;
  onOpenQr: (card: SceneProjectCard) => void;
};

function EditorialProjectCard({ card, index, onOpenQr }: ProjectCardProps) {
  const isMaintenance = Boolean(card.underMaintenance);
  const isPlaceholder = Boolean(card.isPlaceholder);
  const isExternal = card.href ? /^https?:\/\//i.test(card.href) : false;
  const isReversed = index % 2 === 1;
  const orderNumber = String(index + 1).padStart(2, '0');
  const actionLabel = card.actionLabel ?? '进入现场探索';
  const arrowSymbol = isExternal ? '↗' : '›';
  const statusTone = isMaintenance ? 'maintenance' : card.statusTone;
  const hasCustomTone = statusTone && statusTone !== 'ok';
  const statusModifier = hasCustomTone ? ` tool-card-status--${statusTone}` : '';
  const dotModifier = hasCustomTone ? ` tool-status-dot--${statusTone}` : '';

  const cardContent = (
    <div className={`scene-editorial-card__grid${isReversed ? ' scene-editorial-card__grid--reverse' : ''}`}>
      <div className="scene-editorial-card__meta">
        <span className="scene-editorial-card__index" aria-hidden="true">
          {orderNumber}
        </span>
        {card.status ? (
          <span className={`tool-card-status${statusModifier}`}>
            <span className={`tool-status-dot${dotModifier}`} />
            {card.status}
          </span>
        ) : null}
        {card.tag ? <span className="tool-card-tag">{card.tag}</span> : null}
      </div>

      <div className="scene-editorial-card__visual">
        <div
          className={`tool-card-mockup-wrapper scene-editorial-card__mockup${isPlaceholder ? ' scene-editorial-card__mockup--blueprint' : ''}`}
        >
          {card.id === 'ai-work-logs' && !isMaintenance ? (
            <SceneWorkLogsPreview />
          ) : (
            <ProjectCardMockup id={card.id} underMaintenance={isMaintenance} variant="editorial" priority={index === 0} />
          )}
        </div>
      </div>

      <div className="scene-editorial-card__body">
        <h2 className="scene-editorial-card__title">{card.title}</h2>
        <p className="scene-editorial-card__description">{card.description || '介绍文案待补充。'}</p>

        {card.specs?.length ? (
          <dl className="scene-editorial-specs">
            {card.specs.map((spec) => (
              <div key={spec.label} className="scene-editorial-specs__item">
                <dt className="scene-editorial-specs__label">{spec.label}</dt>
                <dd
                  className={`scene-editorial-specs__value${spec.tone ? ` scene-editorial-specs__value--${spec.tone}` : ''}`}
                >
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {isMaintenance || card.statusNote || card.qr || card.href ? (
          <div className="scene-editorial-card__actions">
            {isMaintenance ? (
              <span className="scene-editorial-card__status-note">内容检修中，暂未开放</span>
            ) : card.statusNote ? (
              <span className="scene-editorial-card__progress-note">
                <span className="scene-editorial-card__progress-bar" aria-hidden="true" />
                <span>{card.statusNote}</span>
              </span>
            ) : card.qr ? (
              <button
                type="button"
                className="scene-editorial-cta"
                onClick={() => onOpenQr(card)}
                aria-haspopup="dialog"
              >
                <span>{actionLabel}</span>
                <span className="scene-editorial-cta__arrow" aria-hidden="true">
                  {arrowSymbol}
                </span>
              </button>
            ) : card.href ? (
              <a
                href={card.href}
                className={card.actionStyle === 'link' ? 'scene-editorial-link' : 'scene-editorial-cta'}
                {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span>{actionLabel}</span>
                <span className="scene-editorial-cta__arrow" aria-hidden="true">
                  {arrowSymbol}
                </span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );

  if (isMaintenance) {
    return (
      <article className="scene-editorial-card scene-editorial-card--maintenance">
        <div className="card-body-dimmed">{cardContent}</div>
        <MaintenanceTapeOverlay />
      </article>
    );
  }

  return <article className="scene-editorial-card">{cardContent}</article>;
}

export default function ScenePage() {
  const [qrCard, setQrCard] = useState<SceneProjectCard | null>(null);
  const [hasLoadedQrModal, setHasLoadedQrModal] = useState(false);

  const handleOpenQr = (card: SceneProjectCard) => {
    setHasLoadedQrModal(true);
    setQrCard(card);
  };

  return (
    <>
      <SiteHeader activeKey="scene" />

      <main className="scene-page">
        <section className="scene-hero" aria-labelledby="scene-title">
          <div className="scene-hero__inner">
            <h1 id="scene-title" className="scene-title">
              案发现场
            </h1>
          </div>
        </section>

        <section className="scene-showcase" aria-label="项目入口">
          <div className="scene-showcase__inner">
            <div className="scene-editorial-list">
              {SCENE_PROJECT_CARDS.map((card, index) => (
                <EditorialProjectCard key={card.id} card={card} index={index} onOpenQr={handleOpenQr} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {hasLoadedQrModal ? (
        <Suspense fallback={null}>
          <SceneQrModal block={qrCard} onClose={() => setQrCard(null)} />
        </Suspense>
      ) : null}
    </>
  );
}
