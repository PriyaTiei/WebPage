import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Footer.css';

gsap.registerPlugin(ScrollTrigger);

const MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Toyota+Industries+Engine+India+Pvt+Ltd+Plot+No+9+Phase+II+Jigani+Industrial+Area+Bengaluru+560105';

export default function Footer() {
  const footerRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const items = footerRef.current?.querySelectorAll('.footer-anim');
      if (items?.length) {
        gsap.fromTo(
          items,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 94%',
              once: true,
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer ref={footerRef} id="contact" className="site-footer" aria-label="Site footer">
      <div className="footer-container">
        <div className="footer-main-row">
          {/* Left: Weightless Brand Lockup */}
          <div className="footer-brand-col footer-anim">
            <a
              href="#home"
              className="footer-brand-lockup"
              aria-label="Toyota Industries Engine India Home"
              onClick={(e) => {
                e.preventDefault();
                handleBackToTop();
              }}
            >
              <img
                src="/tiei-logo.png"
                alt="TIEI India"
                className="footer-logo"
                width={92}
                height={23}
              />
              <span className="footer-logo-divider" aria-hidden="true" />
              <span className="footer-company-name">
                Toyota Industries Engine India Pvt. Ltd.
              </span>
            </a>
          </div>

          {/* Center: Clean Open Contact Grid (Zero Boxes) */}
          <div className="footer-contact-grid footer-anim">
            <a href="tel:+918067000000" className="footer-item is-link">
              <span className="footer-label">TEL</span>
              <span className="footer-value">+91 (080) 6700-0000</span>
            </a>

            <div className="footer-item">
              <span className="footer-label">FAX</span>
              <span className="footer-value">+91 (080) 6700-0001</span>
            </div>

            <a href="mailto:tiei@tiei.toyota-industries.com" className="footer-item is-link">
              <span className="footer-label">MAIL</span>
              <span className="footer-value">tiei@tiei.toyota-industries.com</span>
            </a>

            <a
              href="https://www.linkedin.com/company/toyota-industries-engine-india/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-item is-link"
            >
              <span className="footer-label">LINKEDIN</span>
              <span className="footer-value">TIEI@LinkedIn ↗</span>
            </a>
          </div>

          {/* Right: Clean Address + Registered Office Map Link */}
          <div className="footer-location-col footer-anim">
            <address className="footer-address">
              <span>Plot No. 9, Phase II, Jigani Industrial Area</span>
              <span>Bengaluru — 560105, Karnataka</span>
            </address>

            <a
              href={MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-map-link"
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>Registered Office Map ↗</span>
            </a>
          </div>
        </div>

        {/* Hairline Copyright Strip */}
        <div className="footer-bottom-bar">
          <span className="footer-copyright">
            &copy; {new Date().getFullYear()} Toyota Industries Engine India Pvt. Ltd.
          </span>
        </div>
      </div>
    </footer>
  );
}
