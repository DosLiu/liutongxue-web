import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { APPLE_REDUCED_TRANSITION, APPLE_SPRING_SHEET, useSiteReducedMotion } from '../motion';
import BrandWordmark from './BrandWordmark';
import { siteAboutMenu, siteContactCta, siteNavItems, sitePaths, type SiteNavKey } from '../site';

type SiteHeaderActiveKey = SiteNavKey | 'about' | null;

type SiteHeaderProps = {
  activeKey?: SiteHeaderActiveKey;
  surface?: 'light' | 'dark';
};

const SiteHeader = forwardRef<HTMLElement, SiteHeaderProps>(function SiteHeader(
  { activeKey, surface = 'light' },
  ref
) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isMobileAboutOpen, setIsMobileAboutOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentPathname, setCurrentPathname] = useState('');
  const mobileNavId = useId();
  const aboutMenuId = useId();
  const mobileAboutId = useId();
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const aboutWrapRef = useRef<HTMLDivElement | null>(null);
  const aboutButtonRef = useRef<HTMLButtonElement | null>(null);
  const shouldReduceMotion = useSiteReducedMotion();

  useEffect(() => {
    setCurrentPathname(window.location.pathname);
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 8);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  useEffect(() => {
    if (!isAboutOpen) {
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && aboutWrapRef.current?.contains(target)) {
        return;
      }
      setIsAboutOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAboutOpen(false);
        aboutButtonRef.current?.focus();
      }
    };

    const closeOnMobile = () => {
      if (window.innerWidth < 768) {
        setIsAboutOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', closeOnMobile);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', closeOnMobile);
    };
  }, [isAboutOpen]);

  useEffect(() => {
    if (!isMobileNavOpen) {
      return undefined;
    }

    const { body, documentElement: html } = document;
    const previous = {
      bodyOverflow: body.style.overflow,
      bodyOverscrollBehavior: body.style.overscrollBehavior,
      htmlOverflow: html.style.overflow
    };
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    html.style.overflow = 'hidden';

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (drawerRef.current?.contains(target) || toggleButtonRef.current?.contains(target)) {
        return;
      }
      setIsMobileNavOpen(false);
    };

    const handleTouchMove = (event: TouchEvent) => {
      const target = event.target;
      if (target instanceof Node && drawerRef.current?.contains(target)) {
        return;
      }
      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileNavOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    const closeOnDesktop = () => {
      if (window.innerWidth >= 768) {
        setIsMobileNavOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', closeOnDesktop);

    return () => {
      body.style.overflow = previous.bodyOverflow;
      body.style.overscrollBehavior = previous.bodyOverscrollBehavior;
      html.style.overflow = previous.htmlOverflow;
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', closeOnDesktop);
    };
  }, [isMobileNavOpen]);

  const drawerTransition = shouldReduceMotion ? APPLE_REDUCED_TRANSITION : APPLE_SPRING_SHEET;

  return (
    <>
      <header
        ref={ref}
        data-surface={surface === 'dark' ? 'dark' : undefined}
        className={`header${isScrolled ? ' is-scrolled' : ''}${isMobileNavOpen ? ' header--mobile-nav-open' : ''}`}
      >
        <div className="header-container">
          <a href={sitePaths.home} className="logo" aria-label="刘同学（Liutongxue）首页">
            <BrandWordmark />
          </a>

          <div className="header-desktop-actions">
            <nav className="header-nav" aria-label="主导航">
              {siteNavItems.map((item) => {
                const isActive = activeKey != null && item.key === activeKey;

                return (
                  <a
                    key={item.key}
                    href={item.href}
                    className={`nav-link${isActive ? ' active-link' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div ref={aboutWrapRef} className="nav-dropdown">
                <button
                  ref={aboutButtonRef}
                  type="button"
                  className={`nav-link nav-dropdown__trigger${activeKey === 'about' ? ' active-link' : ''}${isAboutOpen ? ' is-open' : ''}`}
                  aria-expanded={isAboutOpen}
                  aria-haspopup="menu"
                  aria-controls={aboutMenuId}
                  onClick={() => setIsAboutOpen((current) => !current)}
                >
                  <span>{siteAboutMenu.label}</span>
                  <svg
                    className="nav-dropdown__chevron"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2.5 4.5 6 8l3.5-3.5" />
                  </svg>
                </button>

                <div
                  id={aboutMenuId}
                  role="menu"
                  aria-label={siteAboutMenu.label}
                  aria-hidden={!isAboutOpen}
                  className={`nav-dropdown__menu${isAboutOpen ? ' is-open' : ''}`}
                >
                  {siteAboutMenu.items.map((subItem) => {
                    const isSubActive =
                      Boolean(subItem.href) &&
                      Boolean(currentPathname) &&
                      currentPathname.replace(/\/+$/, '') === subItem.href!.replace(/\/+$/, '');
                    return subItem.href ? (
                      <a
                        key={subItem.key}
                        role="menuitem"
                        href={subItem.href}
                        className={`nav-dropdown__item${isSubActive ? ' active-link' : ''}`}
                        aria-current={isSubActive ? 'page' : undefined}
                        tabIndex={isAboutOpen ? undefined : -1}
                        onClick={() => setIsAboutOpen(false)}
                      >
                        <span>{subItem.label}</span>
                      </a>
                    ) : (
                      <button
                        key={subItem.key}
                        type="button"
                        role="menuitem"
                        className="nav-dropdown__item nav-dropdown__item--pending"
                        aria-disabled="true"
                        tabIndex={isAboutOpen ? undefined : -1}
                        onClick={(event) => event.preventDefault()}
                      >
                        <span>{subItem.label}</span>
                        <span className="nav-dropdown__badge">即将上线</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <a href={siteContactCta.href} className="nav-cta">
                {siteContactCta.label}
              </a>
            </nav>
          </div>

          <div className="mobile-nav-shell">
            <button
              ref={toggleButtonRef}
              type="button"
              className={`mobile-nav-toggle${isMobileNavOpen ? ' is-open' : ''}`}
              aria-expanded={isMobileNavOpen}
              aria-controls={mobileNavId}
              aria-label={isMobileNavOpen ? '关闭主导航' : '打开主导航'}
              onClick={() => setIsMobileNavOpen((current) => !current)}
            >
              <span className="mobile-nav-toggle__icon" aria-hidden="true">
                <span className="mobile-nav-toggle__line" />
                <span className="mobile-nav-toggle__line" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMobileNavOpen ? (
          <m.div
            key="mobile-nav-backdrop"
            className="mobile-nav-backdrop"
            data-surface={surface === 'dark' ? 'dark' : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}
        {isMobileNavOpen ? (
          <m.nav
            key="mobile-nav-drawer"
            ref={drawerRef}
            id={mobileNavId}
            data-surface={surface === 'dark' ? 'dark' : undefined}
            className="mobile-nav-drawer"
            aria-label="移动端主导航"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={drawerTransition}
          >
            <div className="mobile-nav-drawer__inner">
              {siteNavItems.map((item) => {
                const isActive = activeKey != null && item.key === activeKey;

                return (
                  <a
                    key={item.key}
                    href={item.href}
                    className={`mobile-nav-link${isActive ? ' active-link' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setIsMobileNavOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span className="mobile-nav-link__chevron" aria-hidden="true">
                      ›
                    </span>
                  </a>
                );
              })}

              <div className="mobile-nav-group">
                <button
                  type="button"
                  className={`mobile-nav-link mobile-nav-group__trigger${activeKey === 'about' ? ' active-link' : ''}${isMobileAboutOpen ? ' is-open' : ''}`}
                  aria-expanded={isMobileAboutOpen}
                  aria-controls={mobileAboutId}
                  onClick={() => setIsMobileAboutOpen((current) => !current)}
                >
                  <span>{siteAboutMenu.label}</span>
                  <svg
                    className="mobile-nav-group__chevron"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2.5 4.5 6 8l3.5-3.5" />
                  </svg>
                </button>

                {isMobileAboutOpen ? (
                  <div id={mobileAboutId} className="mobile-nav-sublist">
                    {siteAboutMenu.items.map((subItem) => {
                      const isSubActive =
                        Boolean(subItem.href) &&
                        Boolean(currentPathname) &&
                        currentPathname.replace(/\/+$/, '') === subItem.href!.replace(/\/+$/, '');
                      return subItem.href ? (
                        <a
                          key={subItem.key}
                          href={subItem.href}
                          className={`mobile-nav-sublink${isSubActive ? ' active-link' : ''}`}
                          aria-current={isSubActive ? 'page' : undefined}
                          onClick={() => {
                            setIsMobileAboutOpen(false);
                            setIsMobileNavOpen(false);
                          }}
                        >
                          <span>{subItem.label}</span>
                          <span className="mobile-nav-link__chevron" aria-hidden="true">
                            ›
                          </span>
                        </a>
                      ) : (
                        <span
                          key={subItem.key}
                          className="mobile-nav-sublink mobile-nav-sublink--pending"
                          aria-disabled="true"
                        >
                          <span>{subItem.label}</span>
                          <span className="nav-dropdown__badge">即将上线</span>
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <a
                href={siteContactCta.href}
                className="mobile-nav-link mobile-nav-link--cta"
                onClick={() => setIsMobileNavOpen(false)}
              >
                {siteContactCta.label}
              </a>
            </div>
          </m.nav>
        ) : null}
      </AnimatePresence>
    </>
  );
});

export default SiteHeader;
