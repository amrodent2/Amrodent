// The original 1672 × 941 photograph includes the Hebrew captions.
// Localize only the lettering, aligned to its native coordinate system. Keep
// the photo, mark, illustration, gold rules and button hit areas in common.
export function EnglishBannerText(){
  return <svg aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 1672 941" fill="#fffaf6" fontFamily="Arial, sans-serif">
    <defs>
      <linearGradient id="en-brand">
        <stop stopColor="#302e2d"/><stop offset=".55" stopColor="#313133"/><stop offset="1" stopColor="#404247"/>
      </linearGradient>
      <linearGradient id="en-panel">
        <stop stopColor="#423935"/><stop offset=".3" stopColor="#312c29"/><stop offset=".64" stopColor="#2d2b2b"/><stop offset=".82" stopColor="#323234"/><stop offset="1" stopColor="#505155"/>
      </linearGradient>
      <linearGradient id="en-body" x2="0" y2="1"><stop stopColor="#423c37" stopOpacity="0"/><stop offset=".76" stopColor="#423c37" stopOpacity="0"/><stop offset="1" stopColor="#46403c" stopOpacity=".88"/></linearGradient>
      <linearGradient id="en-gold" x2="0" y2="1">
        <stop stopColor="#f8c79e"/><stop offset=".64" stopColor="#eeb37d"/><stop offset="1" stopColor="#f0bc89"/>
      </linearGradient>
      <linearGradient id="en-legends">
        <stop stopColor="#3b3531"/><stop offset=".55" stopColor="#494440"/><stop offset=".85" stopColor="#47413e"/><stop offset="1" stopColor="#675e57"/>
      </linearGradient>
      <linearGradient id="en-quote">
        <stop stopColor="#51483f"/><stop offset=".48" stopColor="#32302e"/><stop offset="1" stopColor="#282626"/>
      </linearGradient>
      <linearGradient id="en-cta" x1="0" y1="0" x2=".3" y2="1">
        <stop stopColor="#cb9465"/><stop offset=".5" stopColor="#ab7548"/><stop offset="1" stopColor="#82491f"/>
      </linearGradient>
      <linearGradient id="en-watch" x2="0" y2="1"><stop stopColor="#3c3734"/><stop offset="1" stopColor="#2c2927"/></linearGradient>
      <filter id="en-feather" x="-15%" y="-35%" width="130%" height="170%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <g textAnchor="middle">
      <path d="M542 97H678V134H542Z M465 131H750V159H465Z" fill="url(#en-brand)"/>
      <text x="609" y="123" fontSize="25" letterSpacing="2.8" fontFamily="Georgia,serif">Dr. Amro</text>
      <text x="609" y="151" fontSize="15" fontWeight="600" letterSpacing=".6">Implant &amp; Cosmetic Dentistry</text>
      <g filter="url(#en-feather)">
        <rect x="61" y="244" width="725" height="291" fill="url(#en-panel)"/>
        <rect x="61" y="244" width="725" height="291" fill="url(#en-body)"/>
      </g>
      <g fontWeight="700" fontStyle="italic" letterSpacing="-3">
        <text x="428" y="324" fontSize="94" fill="#fff">A new smile</text>
        <text x="428" y="421" fontSize="89" fill="url(#en-gold)">with confidence</text>
      </g>
      <g fontSize="28" fontStyle="italic">
        <text x="428" y="480">Dental implants, cosmetic dentistry</text>
        <text x="428" y="517">and restorative care in Jerusalem</text>
      </g>
      <g filter="url(#en-feather)" fill="url(#en-legends)">
        <rect x="86" y="610" width="668" height="67"/>
      </g>
      <path d="M320 607v56 M537 607v56" stroke="#b49472" strokeOpacity=".7"/>
      <g fontSize="23" fontWeight="600">
        <text x="206" y="636">Personal care</text><text x="206" y="663">at every step</text>
        <text x="428" y="636">Advanced</text><text x="428" y="663">technology</text>
        <text x="655" y="636">Experience in</text><text x="655" y="663">dental implants</text>
      </g>
      <rect x="104" y="722" width="263" height="51" rx="24" fill="url(#en-watch)"/>
      <rect x="447" y="720" width="236" height="55" rx="26" fill="url(#en-cta)"/>
      <text x="244" y="755" fontSize="23" fontWeight="600">Watch the clinic tour</text>
      <text x="570" y="755" fontSize="23" fontWeight="600">Request a visit</text>
    </g>
    <path d="M1307 167H1649V445H1518L1445 456L1420 407L1313 381Z" filter="url(#en-feather)" fill="url(#en-quote)"/>
    <g fontStyle="italic" fontSize="27" textAnchor="end">
      <text x="1615" y="201">My goal is to help you</text>
      <text x="1615" y="242">regain your quality of</text>
      <text x="1615" y="283">life, your confidence</text>
      <text x="1615" y="324">and the smile</text>
      <text x="1615" y="365">you want.”</text>
      <text transform="translate(1617 420) rotate(-9)" fontFamily="Georgia,serif" fontSize="36" fill="#f5be8c">Dr. Amro</text>
    </g>
  </svg>;
}
