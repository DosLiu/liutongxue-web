import { m } from 'motion/react';
import wechatQr from '../assets/contact/wechat-qr.webp';
import feishuQr from '../assets/contact/feishu-qr.webp';
import { APPLE_SPRING_DEFAULT } from '../motion';
import './StartBuildingSection.css';

export default function StartBuildingSection() {
  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="contact-container">
        <m.header
          className="contact-header"
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={APPLE_SPRING_DEFAULT}
        >
          <h2 id="contact-title" className="contact-title">
            与我链接
          </h2>
        </m.header>

        <div className="contact-qr-grid" aria-label="联系二维码">
          <m.figure
            className="contact-qr-card"
            initial={{ y: 14 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={APPLE_SPRING_DEFAULT}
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
          </m.figure>

          <m.figure
            className="contact-qr-card"
            initial={{ y: 14 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ ...APPLE_SPRING_DEFAULT, delay: 0.06 }}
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
          </m.figure>
        </div>
      </div>
    </section>
  );
}
