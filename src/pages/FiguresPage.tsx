import { useState } from 'react';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import DeferredEmailLogin from '../features/email-auth/DeferredEmailLogin';
import { useEmailAuth } from '../features/email-auth/useEmailAuth';
import steveJobsAvatar from '../assets/figures/steve-jobs.webp';
import elonMuskAvatar from '../assets/figures/elon-musk.webp';
import zhangYimingAvatar from '../assets/figures/zhang-yiming.webp';
import johnVonNeumannAvatar from '../assets/figures/john-von-neumann.webp';
import alanTuringAvatar from '../assets/figures/alan-turing.webp';
import liuDongshengWide from '../assets/figures/liu-dongsheng-wide.webp';
import { sitePaths } from '../site';
import './FiguresPage.css';

type FigureEntry = {
  id: string;
  name: string;
  tagline: readonly string[];
  avatarImageSrc: string;
  avatarObjectPosition?: string;
  avatarOrigin?: string;
  avatarScale?: number;
  href: string;
};

const figureEntries: FigureEntry[] = [
  {
    id: 'steve-jobs',
    name: '乔布斯',
    tagline: ['产品定义、', '设计判断', '与极简聚焦'],
    avatarImageSrc: steveJobsAvatar,
    avatarObjectPosition: '50% 22%',
    href: sitePaths.figuresSteveJobs
  },
  {
    id: 'elon-musk',
    name: '马斯克',
    tagline: ['第一性原理、', '工程推进', '与未来产业'],
    avatarImageSrc: elonMuskAvatar,
    avatarObjectPosition: '50% 18%',
    href: sitePaths.figuresElonMusk
  },
  {
    id: 'zhang-yiming',
    name: '张一鸣',
    tagline: ['产品增长、', '组织效率', '与延迟满足'],
    avatarImageSrc: zhangYimingAvatar,
    avatarObjectPosition: '48% 26%',
    avatarOrigin: '48% 26%',
    avatarScale: 1.62,
    href: sitePaths.figuresZhangYiming
  }
];

const pioneerFigureEntries: FigureEntry[] = [
  {
    id: 'john-von-neumann',
    name: '冯·诺依曼',
    tagline: ['博弈论决策、', '系统架构', '与数学建模'],
    avatarImageSrc: johnVonNeumannAvatar,
    avatarObjectPosition: '50% 20%',
    href: sitePaths.figuresJohnVonNeumann
  },
  {
    id: 'alan-turing',
    name: '图灵',
    tagline: ['可计算边界、', '机器智能', '与形式化推理'],
    avatarImageSrc: alanTuringAvatar,
    avatarObjectPosition: '50% 20%',
    href: sitePaths.figuresAlanTuring
  }
];

function FigurePortraitCard({ entry, priority = false }: { entry: FigureEntry; priority?: boolean }) {
  return (
    <a className="figure-card" href={entry.href} aria-label={`进入 ${entry.name} 对话`}>
      <div className="figure-card__media">
        <img
          src={entry.avatarImageSrc}
          alt={entry.name}
          className="figure-card__image"
          style={{
            objectPosition: entry.avatarObjectPosition ?? 'center',
            ...(entry.avatarOrigin ? { transformOrigin: entry.avatarOrigin } : {}),
            ...(entry.avatarScale ? { ['--portrait-base-scale' as string]: entry.avatarScale } : {})
          }}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
        />
      </div>

      <div className="figure-card__footer">
        <div className="figure-card__info">
          <h2 className="figure-card__name">{entry.name}</h2>
          <p className="figure-card__tagline">
            {entry.tagline.map((phrase) => <span key={phrase}>{phrase}</span>)}
          </p>
        </div>
        <span className="figure-card__arrow" aria-hidden="true">
          ›
        </span>
      </div>
    </a>
  );
}

export default function FiguresPage() {
  const auth = useEmailAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const accountQuotaText =
    auth.quota && auth.quota.remaining !== null
      ? `今日剩余 ${auth.quota.remaining} / ${auth.quota.limit} 次`
      : `每日 ${auth.dailyLimit} 次额度`;

  return (
    <div className="figures-page">
      <SiteHeader activeKey="figures" />

      <main className="figures-main">
        <section className="figures-hero" aria-labelledby="figures-title">
          <div className="figures-hero__inner">
            <h1 id="figures-title" className="figures-title">
              顶级思维面对面
            </h1>
            <p className="figures-subtitle">与行业传奇，展开一场跨时空的深度对话</p>
            <div className="figures-auth-slot">
              {auth.loginReady ? (
                auth.authenticated && auth.user ? (
                  <div className="figures-auth-pill" aria-live="polite">
                    <span className="figures-auth-pill__dot" aria-hidden="true" />
                    <span className="figures-auth-pill__email">{auth.user.displayName || auth.user.emailMasked}</span>
                    {auth.user.memberTier === 'free' ? <span className="figures-auth-pill__tier">免费会员</span> : null}
                    <span className="figures-auth-pill__sep" aria-hidden="true" />
                    <span className="figures-auth-pill__quota">{accountQuotaText}</span>
                    <button
                      type="button"
                      className="figures-auth-pill__logout"
                      onClick={() => void auth.logout()}
                    >
                      退出
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="figures-auth-pill figures-auth-pill--guest"
                    onClick={() => setIsLoginOpen(true)}
                  >
                    <span>游客每天可体验 5 次对话</span>
                    <span className="figures-auth-pill__sep" aria-hidden="true" />
                    <span className="figures-auth-pill__cta">
                      邮箱登录解锁 {auth.dailyLimit} 次 <span aria-hidden="true">›</span>
                    </span>
                  </button>
                )
              ) : !auth.loaded ? (
                <span className="figures-auth-hint figures-auth-hint--pending" aria-hidden="true">
                  正在同步对话额度…
                </span>
              ) : (
                <p className="figures-auth-hint">游客每天可体验 5 次对话</p>
              )}
            </div>
          </div>
        </section>

        <div className="figures-gallery-band">
          <div className="figures-shell">
            <section className="figures-grid" aria-label="当代科技与商业人物">
              {figureEntries.map((entry, idx) => (
                <FigurePortraitCard key={entry.id} entry={entry} priority={idx < 2} />
              ))}
            </section>

            <section className="figures-grid figures-grid--duo" aria-label="计算与人工智能奠基双星">
              {pioneerFigureEntries.map((entry) => (
                <FigurePortraitCard key={entry.id} entry={entry} />
              ))}
            </section>

            <section className="figures-featured" aria-labelledby="figures-digital-intro-title">
              <div className="figures-featured-card">
                <div className="figures-featured-card__media">
                  <img
                    src={liuDongshengWide}
                    alt="刘同学"
                    className="figures-featured-card__avatar-image"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="figures-featured-card__body">
                  <p className="figures-featured-card__eyebrow">一个持续进化中的刘同学</p>
                  <h2 id="figures-digital-intro-title" className="figures-featured-card__title">
                    把我走过的路，和想过的事，
                    <br className="figures-desktop-br" />
                    用数字分身，跨越时空与你交谈
                  </h2>
                  <a
                    className="figures-featured-card__cta"
                    href={sitePaths.figuresLiuDongsheng}
                    aria-label="进入刘同学的数字分身对话"
                  >
                    <span>开始对话</span>
                    <span className="figures-featured-card__cta-arrow" aria-hidden="true">›</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />

      <DeferredEmailLogin
        open={isLoginOpen}
        theme="light"
        dailyLimit={auth.dailyLimit}
        defaultCooldownSeconds={auth.cooldownSeconds}
        onClose={() => setIsLoginOpen(false)}
        onSendCode={auth.sendCode}
        onVerifyCode={auth.verifyCode}
        onCompleteRegistration={auth.completeRegistration}
      />
    </div>
  );
}
