const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function tarih(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!m) return esc(iso);
  return `${Number(m[3])} ${AYLAR[Number(m[2]) - 1]} ${m[1]}`;
}

function ozet(p, n = 150) {
  const t = [...(p.paragraphs || [])].slice(0, 3).join(" ");
  if (t.length <= n) return t;
  return t.slice(0, n).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "") + "…";
}

const waLink = (num) => {
  const d = String(num || "").replace(/\D/g, "");
  if (!d) return "";
  const full = d.startsWith("90") ? d : d.startsWith("0") ? "9" + d : "90" + d;
  return `https://wa.me/${full}`;
};

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">`;

function head({ title, desc, url, image, type = "website" }) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://kuantumkelebegi.com${esc(image || "/assets/serap.webp")}">
<meta property="og:type" content="${type}">
<link rel="canonical" href="https://kuantumkelebegi.com${esc(url)}">
<meta name="theme-color" content="#2B1530">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/favicon.png">
${FONTS}
</head>
<body>
`;
}

const header = () => `<header>
  <div class="wrap bar">
    <a class="brand" href="/" aria-label="Kuantum Kelebeği ana sayfa">
      <img src="/assets/favicon.png" alt="" width="52" height="52">
      <span>Kuantum<br>Kelebeği</span>
    </a>
    <nav aria-label="Ana menü">
      <ul>
        <li><a href="/#hakkimda">Hakkımda</a></li>
        <li><a href="/#hizmetler">Hizmetler</a></li>
        <li><a href="/yazilar/">Yazılar</a></li>
        <li><a href="/#kitaplarim">Kitaplarım</a></li>
        <li><a href="/#iletisim">İletişim</a></li>
      </ul>
    </nav>
    <a class="btn btn-dolu" href="/#iletisim">Randevu al</a>
  </div>
</header>
`;

const ICON = {
  ig: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  li: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>`,
  wa: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>`,
  tel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>`,
};

function iletisim(site) {
  const c = site.contact || {};
  const cs = site.contactSection || {};
  const k = [];
  const wa = waLink(c.whatsapp);
  if (wa) k.push(`<a class="kanal" href="${esc(wa)}" target="_blank" rel="noopener">${ICON.wa}<span><b>WhatsApp'tan yaz</b><small>${esc(c.whatsapp)}</small></span></a>`);
  if (c.phone) k.push(`<a class="kanal" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ""))}">${ICON.tel}<span><b>Telefonla ara</b><small>${esc(c.phone)}</small></span></a>`);
  if (c.instagram) k.push(`<a class="kanal" href="${esc(c.instagram)}" target="_blank" rel="noopener">${ICON.ig}<span><b>Instagram'dan mesaj gönder</b><small>${esc(c.instagramHandle || "Instagram")}</small></span></a>`);
  if (c.email) k.push(`<a class="kanal" href="mailto:${esc(c.email)}?subject=Randevu%20talebi">${ICON.mail}<span><b>E-posta gönder</b><small>${esc(c.email)}</small></span></a>`);
  if (c.linkedin) k.push(`<a class="kanal" href="${esc(c.linkedin)}" target="_blank" rel="noopener">${ICON.li}<span><b>LinkedIn'de bağlan</b><small>Müzeyyen Serap Dayı</small></span></a>`);
  return `  <section class="iletisim" id="iletisim">
    <div class="wrap">
      <div>
        <h2>${esc(cs.title)}</h2>
        <p>${esc(cs.text)}</p>
      </div>
      <div class="kanallar">
        ${k.join("\n        ")}
      </div>
    </div>
  </section>
`;
}

const footer = () => `<footer>
  <div class="wrap">
    <span>© ${new Date().getFullYear()} Kuantum Kelebeği. Tüm hakları saklıdır.</span>
    <span>Kuantum Yaşam Koçu ve NLP Master Trainer</span>
  </div>
</footer>

</body>
</html>`;

function kart(p) {
  return `        <li>
          <time datetime="${esc(p.date)}">${tarih(p.date)}</time>
          <h3><a href="/yazilar/${esc(p.slug)}/">${esc(p.title)}</a></h3>
          <p>${esc(ozet(p))}</p>
        </li>`;
}

const ADIM_IKON = [
  `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><ellipse cx="32" cy="32" rx="12" ry="24"/><path d="M22 20c6 3 14 3 20 0M21 30c7 3 15 3 22 0M21 40c7 3 15 3 22 0M23 49c5 2 13 2 18 0"/></svg>`,
  `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><ellipse cx="32" cy="34" rx="10" ry="20"/><path d="M32 14c-3-5-8-7-12-6M32 14c3-5 8-7 12-6"/><path d="M22 34c-6-4-12-4-14 0s4 8 14 4M42 34c6-4 12-4 14 0s-4 8-14 4"/></svg>`,
  `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M32 18v32"/><path d="M32 22C26 8 8 6 6 16s8 18 26 14M32 22C38 8 56 6 58 16s-8 18-26 14M32 32c-6 2-18 6-16 14s12 6 16-4M32 32c6 2 18 6 16 14s-12 6-16-4"/><path d="M32 18c-2-5-5-7-8-8M32 18c2-5 5-7 8-8"/></svg>`,
];

export function renderHome(site, posts) {
  const bk = site.books || {}, h = site.hero || {}, a = site.about || {}, j = site.journey || {}, sv = site.services || {}, cl = site.club || {};
  const meetings = (cl.meetings || []).filter((m) => m.book || m.text);
  return head({ title: "Kuantum Kelebeği · Müzeyyen Serap Dayı", desc: h.text, url: "/", image: h.photo }) + header() + `
<main>
  <section class="hero">
    <div class="wrap">
      <div>
        <h1>${esc(h.title)}</h1>
        <p class="alt">${esc(h.text)}</p>
        <div class="eylem">
          <a class="btn btn-dolu" href="#iletisim">Randevu al</a>
          <a class="btn btn-bos" href="#hizmetler">Neler sunuyorum?</a>
        </div>
      </div>
      <figure class="koza">
        <div class="cerceve"><img src="${esc(h.photo)}" alt="${esc(h.name)}" width="640" height="961"></div>
        <figcaption class="unvan">${esc(h.name)}</figcaption>
      </figure>
    </div>
  </section>

  <section class="hakkimda" id="hakkimda">
    <div class="wrap">
      <h2>${esc(a.title)}</h2>
      <div class="metin">
        ${(a.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("\n        ")}
        <ul class="rozetler">
          ${(a.badges || []).map((b) => `<li>${esc(b)}</li>`).join("\n          ")}
        </ul>
      </div>
    </div>
  </section>

  <section class="yolculuk" id="yolculuk">
    <div class="wrap">
      <h2>${esc(j.title)}</h2>
      <div class="adimlar">
        ${(j.steps || []).map((s, i) => `<div class="adim">
          ${ADIM_IKON[i % 3]}
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
        </div>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="hizmetler" id="hizmetler">
    <div class="wrap">
      <h2>${esc(sv.title)}</h2>
      <ul class="liste">
        ${(sv.items || []).map((s) => `<li>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}${/kitap/i.test(s.title) ? `\n            <a class="not" href="#kitap-kulubu">Kitap kulübünü incele</a>` : ""}</p>
        </li>`).join("\n        ")}
      </ul>
    </div>
  </section>

  <section class="yazilar" id="yazilar">
    <div class="wrap">
      <div class="bas">
        <h2>Yazılar</h2>
        <a class="btn btn-bos" href="/yazilar/">Tüm yazılar</a>
      </div>
      <ul class="yazi-listesi">
${posts.slice(0, 3).map(kart).join("\n")}
      </ul>
    </div>
  </section>

  <section class="kitaplar" id="kitaplarim">
    <div class="wrap">
      <h2>${esc(bk.title)}</h2>
      ${bk.intro ? `<p class="giris">${esc(bk.intro)}</p>` : ""}
      <div class="kitap-listesi">
        ${(bk.items || []).filter((b) => b.title).map((b) => `<article class="kitap">
          ${b.cover ? `<img src="${esc(b.cover)}" alt="${esc(b.title)} kitap kapağı" loading="lazy">` : ""}
          <div>
            <h3>${esc(b.title)}</h3>
            ${b.detail ? `<p class="detay">${esc(b.detail)}</p>` : ""}
            ${b.text ? `<p>${esc(b.text)}</p>` : ""}
            <div class="kitap-eylem">
              ${b.buyUrl ? `<a class="btn btn-dolu" href="${esc(b.buyUrl)}" target="_blank" rel="noopener">İmzalı satın al</a>` : ""}
              ${b.storeUrl ? `<a class="btn btn-bos" href="${esc(b.storeUrl)}" target="_blank" rel="noopener">Kitapyurdu'nda incele</a>` : ""}
            </div>
          </div>
        </article>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="kulup" id="kitap-kulubu">
    <div class="wrap">
      <div>
        <h2>${esc(cl.title)}</h2>
        ${(cl.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("\n        ")}
        ${cl.whatsapp ? `<a class="btn btn-wa" href="${esc(cl.whatsapp)}" target="_blank" rel="noopener">${ICON.wa} WhatsApp grubuna katıl</a>` : ""}
      </div>
      <div class="bulusmalar">
        ${meetings.map((m) => `<aside class="bulusma">
          <p class="etiket">${esc(m.label)}</p>
          <h3>${esc(m.book)}</h3>
          <p>${esc(m.text)}</p>
          ${m.detail ? `<p class="detay">${esc(m.detail)}</p>` : ""}
        </aside>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="soz">
    <div class="wrap">
      <img class="kelebek" src="/assets/favicon.png" alt="" width="72" height="72">
      <blockquote>${esc(site.quote)}</blockquote>
    </div>
  </section>

${iletisim(site)}</main>

` + footer();
}

export function renderList(site, posts) {
  const c = site.contact || {};
  return head({ title: "Yazılar · Kuantum Kelebeği", desc: "Müzeyyen Serap Dayı'dan farkındalık, dönüşüm ve kişisel gelişim üzerine yazılar.", url: "/yazilar/" }) + header() + `
<main>
  <section class="yazilar sayfa-bas">
    <div class="wrap">
      <h1>Yazılar</h1>
      <p class="giris">Farkındalık, dönüşüm ve kendine dönmek üzerine kısa notlar.${c.instagram ? ` Daha fazlası için <a href="${esc(c.instagram)}" target="_blank" rel="noopener">Instagram'da ${esc(c.instagramHandle || "")}</a>.` : ""}</p>
      <ul class="yazi-listesi">
${posts.map(kart).join("\n")}
      </ul>
    </div>
  </section>
${iletisim(site)}</main>

` + footer();
}

export function renderPost(site, posts, i) {
  const p = posts[i];
  const onceki = posts[i + 1], sonraki = posts[i - 1];
  const par = p.paragraphs || [];
  return head({ title: `${p.title} · Kuantum Kelebeği`, desc: par[0] || p.title, url: `/yazilar/${p.slug}/`, image: p.image, type: "article" }) + header() + `
<main>
  <article class="makale">
    <div class="wrap dar">
      <a class="geri" href="/yazilar/">Tüm yazılar</a>
      <time datetime="${esc(p.date)}">${tarih(p.date)}</time>
      <h1>${esc(p.title)}</h1>
      ${p.image ? `<img class="kapak" src="${esc(p.image)}" alt="">` : ""}
      <div class="metin">
        ${par.map((x) => `<p>${esc(x)}</p>`).join("\n        ")}
      </div>
      ${p.question ? `<aside class="soru">
        <p class="etiket">Kendine sor</p>
        <p>${esc(p.question)}</p>
      </aside>` : ""}
      ${p.source ? `<p class="kaynak">Bu yazı ilk olarak <a href="${esc(p.source)}" target="_blank" rel="noopener">Instagram'da</a> paylaşıldı. Yazar: Müzeyyen Serap Dayı.</p>` : ""}
      <nav class="yazi-gezinti" aria-label="Diğer yazılar">
        ${onceki ? `<a href="/yazilar/${esc(onceki.slug)}/"><small>Önceki yazı</small>${esc(onceki.title)}</a>` : "<span></span>"}
        ${sonraki ? `<a class="sag" href="/yazilar/${esc(sonraki.slug)}/"><small>Sonraki yazı</small>${esc(sonraki.title)}</a>` : "<span></span>"}
      </nav>
    </div>
  </article>
${iletisim(site)}</main>

` + footer();
}

export function render404(site) {
  return head({ title: "Sayfa bulunamadı · Kuantum Kelebeği", desc: "", url: "/" }) + header() + `
<main>
  <section class="yazilar sayfa-bas">
    <div class="wrap">
      <h1>Bu sayfa bulunamadı.</h1>
      <p class="giris">Aradığın sayfa taşınmış ya da kaldırılmış olabilir. <a href="/">Ana sayfaya dön</a> ya da <a href="/yazilar/">yazılara göz at</a>.</p>
    </div>
  </section>
</main>
` + footer();
}
