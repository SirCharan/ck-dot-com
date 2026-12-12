import { BatteryFull, Signal, Wifi } from "lucide-react";

// Decorative chat mock beside the hero flow. One aria-label carries the conversation; the inner text is hidden from AT.
const LABEL =
  "Illustration of a chat with the Claude bot on a phone. The bot sends a signal: buy NIFTY 26000 CE at 142, stop loss 118, target 190, with a small price chart and two lines of reasoning. You ask how many lots; the bot replies that with ₹1L capital you should take 2 lots and keep the stop loss.";

// Price chart: premium 110..200 mapped onto a 240x96 box. y = 96 - (p - 110) * 96 / 90.
const Y = (p: number) => +(96 - ((p - 110) * 96) / 90).toFixed(1);
const PRICES = [131, 127, 133, 129, 124, 128, 126, 131, 129, 134, 132, 137, 135, 140, 142];
const LINE = PRICES.map((p, i) => `${i ? "L" : "M"} ${i * 12} ${Y(p)}`).join(" ");
const LAST_X = (PRICES.length - 1) * 12;

export default function Phone() {
  return (
    <figure className="sg-phone-wrap" role="img" aria-label={LABEL}>
      <div className="sg-phone" aria-hidden="true">
        <div className="sg-screen">
          <div className="sg-status">
            <span>10:14</span>
            <span className="sg-island" />
            <span className="sg-status-ico">
              <Signal size={12} strokeWidth={2} />
              <Wifi size={12} strokeWidth={2} />
              <BatteryFull size={15} strokeWidth={1.75} />
            </span>
          </div>

          <div className="sg-chat-head">
            <span className="sg-avatar"><img src="/images/signals/claude-color.svg" width={18} height={18} alt="" /></span>
            <span className="sg-chat-name">Claude</span>
            <span className="sg-bot-tag">bot</span>
          </div>

          <div className="sg-thread">
            <div className="sg-msg sg-msg-bot sg-signal">
              <div className="sg-sig-top">
                <span className="sg-sig-side">BUY</span>
                <span className="sg-sig-inst">NIFTY 26000 CE</span>
              </div>
              <svg className="sg-chart" viewBox="0 0 240 96">
                <line className="sg-lvl sg-lvl-tp" x1="0" x2="240" y1={Y(190)} y2={Y(190)} />
                <line className="sg-lvl sg-lvl-en" x1="0" x2="240" y1={Y(142)} y2={Y(142)} />
                <line className="sg-lvl sg-lvl-sl" x1="0" x2="240" y1={Y(118)} y2={Y(118)} />
                <path className="sg-price" d={LINE} />
                <circle className="sg-price-dot" cx={LAST_X} cy={Y(142)} r="3" />
                <text className="sg-lvl-txt sg-lvl-tp-txt" x="238" y={Y(190) - 4}>TP</text>
                <text className="sg-lvl-txt" x="238" y={Y(142) - 4}>Entry</text>
                <text className="sg-lvl-txt sg-lvl-sl-txt" x="238" y={Y(118) - 4}>SL</text>
              </svg>
              <dl className="sg-levels">
                <div><dt>Entry</dt><dd>142</dd></div>
                <div><dt>SL</dt><dd className="sg-sell">118</dd></div>
                <div><dt>TP</dt><dd className="sg-buy">190</dd></div>
              </dl>
              <p className="sg-why">Put writers are holding 25,900, so dips are getting bought.</p>
              <p className="sg-why">Price just broke this morning&apos;s range high on rising volume.</p>
            </div>

            <p className="sg-msg sg-msg-you">How many lots?</p>

            <p className="sg-msg sg-msg-bot sg-reply">Your capital is ₹1L, so take 2 lots. Remember to keep the SL at 118.</p>
          </div>
        </div>
      </div>
    </figure>
  );
}
