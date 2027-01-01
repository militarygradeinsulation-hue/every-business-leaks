/** Consistent Red styling for every rendered public resource page.
 * The actual page content, native forms, scripts, routes and structured data
 * remain intact; only the visual shell, fonts, colors and preview are changed.
 */
export const redResourceStylesheet = "/forensics/red-pages.css";
const root = "https://businessforensics.tech";
const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&amp;family=Hanken+Grotesk:wght@400;500;600;700&amp;family=IBM+Plex+Mono:wght@400;500;600;700&amp;family=Oxanium:wght@500;600;700;800&amp;family=Share+Tech+Mono&amp;display=swap" rel="stylesheet">';
const redHeader = '<header><div class="wrap bar"><a class="logo" href="/" aria-label="Aetheris Technology home"><img src="/red-release/assets/aetheris-red-icon.svg" width="34" height="34" alt=""><span>AETHERIS<small>TECHNOLOGY</small></span></a><span class="red-brand-caption">BUSINESS FORENSICS &nbsp; / &nbsp; SYSTEM INTELLIGENCE &nbsp; / &nbsp; RISK EXPOSURE</span><nav id="nav" aria-label="Main"><a href="/">Home</a><a href="/scans">Scans</a><a href="/margin-leak-audit">Investigations</a><a href="/#command">Command</a><a href="/sample-audit">Evidence</a><a href="/who-is-joseph-toney">About</a><a href="/podcast">Podcast</a><a class="portal" href="/portal">Client portal</a><a class="navCall" href="tel:+13173762110">(317) 376-2110</a></nav><a class="btn top" href="/scans">Find My Business Leaks →</a><button type="button" id="menu" aria-label="Navigation" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h20M2 17h20"/></svg></button></div></header>';

export function redResourceDocument(html:string):string {
  return html
    .replace(/<link rel="stylesheet" href="\/forensics\/(?:style|story|futurist|contractors|guests)\.css">/g, "")
    .replace("</head>", fonts + '<link rel="stylesheet" href="' + redResourceStylesheet + '"></head>')
    .replace("<body>","<body class=\"red-resource\">")
    .replace(/<header><div class="wrap bar">[\s\S]*?<\/div><\/header>/,redHeader)
    .replace('<link rel="icon" href="/forensics/favicon.png"><link rel="apple-touch-icon" href="/forensics/favicon.png">','<link rel="icon" href="/red-release/assets/aetheris-red-icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/red-release/assets/aetheris-red-icon.png">')
    .replaceAll(root+"/forensics/business-forensics.jpg",root+"/red-release/assets/aetheris-red-social.jpg")
    .replaceAll("A human profile in copper light, Aetheris Business Forensics","Aetheris Red, business forensics and system intelligence")
    .replaceAll('src="/forensics/booking.js"','src="/forensics/red-booking.js"')
     .replace('<a href="/work">Our work</a>', '<a href="/work">Our work</a><a href="/?design=classic#leadership">Leadership</a>')
    .replaceAll('<a href="/#speed">Free leak scan</a>','<a href="/?design=classic#contact">Request a leak review</a>');
}
