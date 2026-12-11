import './SiteFooter.css';

type SiteFooterProps = {
  surface?: 'light' | 'dark';
};

export default function SiteFooter({ surface = 'light' }: SiteFooterProps) {
  return (
    <footer
      className="site-footer"
      data-surface={surface === 'dark' ? 'dark' : undefined}
    >
      <div className="site-footer__inner">
        <div className="site-footer__note-row">
          <p className="site-footer__description">
            Built with <span className="site-footer__heart" aria-hidden="true">♥</span> — GPT5.4 · Opus5.5 · Gemini4
          </p>
        </div>

        <div className="site-footer__legal-row">
          <p className="site-footer__copyright">
            Copyright © {new Date().getFullYear()} Liutongxue. 保留所有权利。
          </p>
        </div>
      </div>
    </footer>
  );
}
