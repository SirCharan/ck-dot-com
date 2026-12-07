import { FROM_PRICE } from "@/stocky/MainPage";
import { Mark } from "./Hero";

export default function Opening() {
  return (
    <section id="opening-soon" className="sg-open" aria-labelledby="sg-open-h">
      <div className="sg-panel">
        <p className="sg-kicker">Opening soon</p>
        <h2 id="sg-open-h" className="sg-open-h">Reserve your spot before we go live</h2>
        <a href="/stocky-signals#reserve" className="sg-btn sg-open-cta">Become a founding member</a>
        <p className="sg-note">From {FROM_PRICE} a month · No payment until we launch</p>

        <div className="sg-phone" role="img" aria-label="Sample Telegram signal preview">
          <div className="sg-phone-in" aria-hidden="true">
            <span className="sg-phone-tag">Sample</span>
            <div className="sg-ph-head">
              <span className="sg-ph-brand"><Mark />Stocky Signals</span>
              <span className="sg-ph-time">10:41</span>
            </div>
            <div className="sg-bubble">
              <div className="sg-sender">
                <span className="sg-ph-av"><Mark /></span>
                <div>
                  <div className="sg-sender-name">Charandeep</div>
                  <div className="sg-sender-sub">Sent you a trade signal</div>
                </div>
              </div>
              <div className="sg-sig">
                <div className="sg-sig-title">NIFTY · BUY</div>
                <div>Entry 24,850</div>
                <div>SL 24,800 · Target 24,980</div>
                <div>Qty 75 lots</div>
              </div>
            </div>
            <div className="sg-reply">
              <span className="sg-reply-l"><span className="sg-ph-av sg-ph-av-s"><Mark /></span>On it — placing now</span>
              <span className="sg-send">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
