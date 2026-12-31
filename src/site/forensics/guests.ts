// Podcast guests as social proof. Every quote is the guest's own words from the
// episode's YouTube transcript (filler words such as "you know" removed), and
// `t` is the second the line starts, so "Watch the moment" opens it there.
export type Guest = { id: string; t: number; name: string; role: string; title: string; quote: string };

export const GUESTS: Guest[] = [
  { id: "PfAoKQwZBoc", t: 3813, name: "Chadd Gibson", role: "CEO, Gibson Painting", title: "Indomitable: legacy at Gibson Painting", quote: "This has been great. I really appreciate you guys having me on … It was a lot of fun." },
  { id: "b2ACzpoSino", t: 3338, name: "Garth Moulton", role: "Co-founder, Jigsaw", title: "Why AI labs buy private company data", quote: "This was good. I didn't know exactly what this was going to be like and this was great. It was much better." },
  { id: "qzexyd0E394", t: 3502, name: "Courtney Confare", role: "Founder, Encoded", title: "Subconscious beliefs", quote: "This is fun. This was super fun." },
  { id: "uul9BERUtE4", t: 544, name: "Matt Zinman", role: "CEO, MindRev", title: "Quiet your inner critic", quote: "I really love the conversations where it is more than a one to one." },
  { id: "oKjXuxfDuSk", t: 4055, name: "Alizah Josette", role: "CEO, Spearhead LLC", title: "Why people quit too early", quote: "I really appreciate this platform and that you all try to do that with this podcast." },
  { id: "O3G-SQztskg", t: 3466, name: "Swayze Yancey", role: "Director, Churchill Mergers", title: "What private equity buyers actually check", quote: "Thank you guys for having me on. It's been a pleasure." },
  { id: "eLoycXnk_gs", t: 3032, name: "Taylor Nikkel", role: "Founder, Prairie Search Co", title: "Why modern hiring is broken", quote: "This has been wonderful." },
  { id: "x3QTS5An6aM", t: 2276, name: "Will Green", role: "CEO, Business Synergy Group Connect", title: "How to price consulting services without guessing", quote: "I'm super excited to know about Ask Intros and everything that you guys are starting to create because that is huge." },
  { id: "uCtTlwqgjFM", t: 3769, name: "Brenda Andress", role: "CEO, SheIS Sports", title: "Why women's sports lack visibility", quote: "I love our conversation." },
  { id: "ey67slQwc6I", t: 3841, name: "Rob Norris", role: "Co-founder, EnergyXchain", title: "What AI changes about running a business", quote: "I appreciate the opportunity, fellas. Thanks very much." },
  { id: "02chXi6Yu2k", t: 2535, name: "Nicole", role: "Interview and resume coach", title: "Fix your resume and prepare for interviews", quote: "Thanks, Joseph. Look at how you've taught me." },
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const watch = (g: Guest) => `https://www.youtube.com/watch?v=${g.id}&t=${g.t}s`;

export function guestSection(id = "guests") {
  const first = GUESTS[0];
  if (!first) return "";
  return `<section class="wrap scene guestproof" id="${id}" aria-labelledby="${id}-h">
 <div class="gp-head reveal"><div class="tag">The ExtraOrdinary Podcast</div><h2 id="${id}-h">Our guests,<br><em>in their own words.</em></h2><p>Founders and CEOs sat down with Joseph Toney, Braden and Dean. Here is what they said on camera. Tap a video to watch the moment.</p></div>
 <div class="gp" data-gp>
  <div class="gp-stage" aria-roledescription="carousel" aria-label="Podcast guests">
   ${GUESTS.map(
     (g, i) =>
       `<figure class="gp-card" data-i="${i}" data-id="${g.id}" data-t="${g.t}" aria-label="${esc(g.name)}, ${i + 1} of ${GUESTS.length}"${i ? ' aria-hidden="true"' : ""}><button type="button" class="gp-play" aria-label="Play the moment from ${esc(g.name)}'s episode"><img src="/forensics/guests/${g.id}.jpg" width="480" height="360" alt="" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"><span class="gp-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="gp-ep">${esc(g.title)}</span></button></figure>`,
   ).join("")}
  </div>
  <div class="gp-copy" aria-live="polite">
   <blockquote class="gp-quote"><p data-q>&ldquo;${esc(first.quote)}&rdquo;</p></blockquote>
   <div class="gp-who"><strong data-n>${esc(first.name)}</strong><span data-r>${esc(first.role)}</span></div>
   <div class="gp-ctl"><button type="button" class="gp-arrow" data-prev aria-label="Previous guest"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="gp-arrow" data-next aria-label="Next guest"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><a class="guideLink" data-w target="_blank" rel="noopener" href="${watch(first)}">Watch the moment</a><span class="gp-count" data-c>1 / ${GUESTS.length}</span></div>
  </div>
  <noscript><ul class="gp-list">${GUESTS.map((g) => `<li><a href="${watch(g)}" target="_blank" rel="noopener">${esc(g.name)}</a>, ${esc(g.role)}: &ldquo;${esc(g.quote)}&rdquo;</li>`).join("")}</ul></noscript>
  <script type="application/json" data-gp-json>${JSON.stringify(GUESTS.map(({ id, t, name, role, quote }) => ({ id, t, name, role, quote }))).replace(/</g, "\\u003c")}</script>
 </div>
</section>`;
}

export function bookSection(id = "book") {
  return `<section class="wrap scene book" id="${id}" aria-labelledby="${id}-h">
 <div class="book-grid">
  <div class="reveal"><div class="gp-head"><div class="tag">Book a call</div><h2 id="${id}-h">Talk with<br><em>Joseph Toney.</em></h2><p>Pick a time that works for you. Tell us where the business feels stuck. You leave with a clear next step.</p></div>
   <ul class="book-points"><li>15 or 30 minutes, on video</li><li>No pitch deck and no pressure</li><li>Bring the numbers or the problem you see</li></ul>
   <a class="btn" data-book href="https://cal.com/joseph-toney-1ndkvl" target="_blank" rel="noopener">Open the calendar</a></div>
  <div class="book-frame reveal" id="book-cal"><div class="book-wait"><span>Loading the calendar…</span><a class="guideLink" href="https://cal.com/joseph-toney-1ndkvl" target="_blank" rel="noopener">Open it on Cal.com</a></div></div>
 </div>
</section>`;
}
