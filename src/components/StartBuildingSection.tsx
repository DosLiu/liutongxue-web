import wechatQr from '../assets/contact/wechat-qr.webp';
import feishuQr from '../assets/contact/feishu-qr.webp';
import './StartBuildingSection.css';

export default function StartBuildingSection() {
  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="contact-container">
        <header
          className="contact-header"
          data-reveal="12"
          data-threshold="0.3"
        >
          <h2 id="contact-title" className="contact-title">
            与我链接
          </h2>
        </header>

        <div className="contact-qr-grid" aria-label="联系二维码">
          <figure
            className="contact-qr-card"
            data-reveal="14"
            data-threshold="0.2"
          >
            <img
              className="contact-qr-image"
              src={wechatQr}
              alt="微信二维码"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
            <figcaption className="contact-qr-caption">微信</figcaption>
          </figure>

          <figure
            className="contact-qr-card"
            data-reveal="14"
            data-threshold="0.2"
            data-delay={60}
          >
            <img
              className="contact-qr-image"
              src={feishuQr}
              alt="飞书二维码"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
            <figcaption className="contact-qr-caption">飞书</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
