import Image from "next/image";

export function HomeAnimatedWatermark() {
  return (
    <div className="home-bg-anim" aria-hidden="true">
      <div className="home-bg-stage">
        <svg className="home-bg-orbit" viewBox="0 0 500 500" fill="none">
          <circle
            className="home-bg-ring-1"
            cx="250"
            cy="250"
            r="224"
            stroke="#0B1F4B"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeDasharray="10 8"
          />
          <circle
            className="home-bg-ring-2"
            cx="250"
            cy="250"
            r="192"
            stroke="#4FD8E8"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeDasharray="84 24 16 24"
          />
          <circle
            className="home-bg-ring-3"
            cx="250"
            cy="250"
            r="160"
            stroke="#C98B4A"
            strokeOpacity="0.55"
            strokeWidth="1.3"
            strokeDasharray="48 18"
          />
          <circle className="home-bg-dot home-bg-d1" cx="78" cy="148" r="6" fill="#0A0A0A" />
          <circle className="home-bg-dot home-bg-d2" cx="420" cy="126" r="4.5" fill="#0A0A0A" />
          <circle className="home-bg-dot home-bg-d3" cx="434" cy="346" r="6" fill="#0A0A0A" />
          <circle className="home-bg-dot home-bg-d4" cx="98" cy="364" r="4" fill="#0A0A0A" />
          <polygon className="home-bg-dot home-bg-d5" points="62,248 70,243 78,248 78,258 70,263 62,258" fill="#0A0A0A" />
          <polygon className="home-bg-dot home-bg-d6" points="418,228 427,223 436,228 436,238 427,243 418,238" fill="#0A0A0A" />
        </svg>

        <div className="home-bg-logo-wrap">
          <div className="home-bg-globe-pulse" />
          <Image
            src="/assets/Logo.png"
            alt=""
            width={1024}
            height={961}
            sizes="(max-width: 640px) 82vw, 520px"
            unoptimized
            className="home-bg-logo"
          />
          <svg className="home-bg-circuit" viewBox="0 0 400 375" fill="none">
            <path
              className="home-bg-circuit-pulse"
              d="M276 92 L152 218 C134 236 144 268 176 266 L246 258 C272 254 278 214 252 198 L224 182"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
