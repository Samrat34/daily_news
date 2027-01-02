// Paste your published Google Sheet CSV link here
const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQcc_yj_hgJtleF_swi64zy1j_86iRYxIVCWi6fB9WsocliXN-hEn3EfOQrNhTJj1M2UyUY35ZX6EIS/pub?gid=1096643559&single=true&output=csv";

// AdSense: put your publisher ID and ad unit IDs here
const PUB_ID = "";  // example: "ca-pub-1234567890123456"
const SLOTS = { top: "", side: "", small1: "", small2: "", small3: "" };

if (PUB_ID) {
  const sc = document.createElement("script");
  sc.async = true;
  sc.crossOrigin = "anonymous";
  sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + PUB_ID;
  document.head.appendChild(sc);
}
document.querySelectorAll(".ad").forEach(box => {
  const slot = SLOTS[box.dataset.slot];
  if (!PUB_ID || !slot) {
    box.innerHTML = '<div class="ph">Advertisement space</div>';
    return;
  }
  box.innerHTML = `Advertisement<ins class="adsbygoogle" style="display:block" data-ad-client="${PUB_ID}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
  (window.adsbygoogle = window.adsbygoogle || []).push({});
});

const box = document.getElementById("news");
document.getElementById("today").textContent = new Date().toDateString();
const id = new URLSearchParams(location.search).get("id");

// Turns a Google Drive share link into a direct image link
function imageUrl(u = "") {
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : u.trim();
}
function el(tag, text, parent) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  parent.appendChild(e);
  return e;
}
function picture(n, parent) {
  if (!n.image) return;
  const i = el("img", "", parent);
  i.src = imageUrl(n.image);
  i.alt = n.title;
}
function section(title, items) {
  const s = el("section", "", box);
  el("h2", title, s).className = "head";
  const grid = el("div", "", s);
  grid.className = "grid";
  items.forEach(n => {
    const a = el("a", "", grid);
    a.href = "?id=" + encodeURIComponent(n.id);
    picture(n, a);
    el("h2", n.title, a);
    el("small", `${n.category}, ${n.date}`, a);
    el("p", n.summary, a);
  });
}
function list(items, category) {
  box.textContent = items.length ? "" : "No news yet.";
  if (!items.length) return;
  if (category) return section(category, items);
  section("Latest news", items.slice(0, 5));
  new Set(items.map(n => n.category)).forEach(c =>
    section(c, items.filter(n => n.category === c).slice(0, 4)));
}
function article(n) {
  box.style.display = "block";
  box.className = "story";
  box.textContent = "";
  if (!n) return el("p", "This story was not found.", box);
  document.title = n.title;
  document.getElementById("search").hidden = true;
  el("h1", n.title, box);
  el("small", `${n.category}, ${n.date}`, box);
  picture(n, box);
  el("p", n.content, box).className = "full";
  const share = el("div", "", box);
  share.className = "share";
  const url = encodeURIComponent(location.href);
  [["Share on Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + url],
   ["Share on WhatsApp", "https://wa.me/?text=" + encodeURIComponent(n.title + " ") + url]
  ].forEach(([text, href]) => {
    const a = el("a", text, share);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
  });
}
// Sample stories, shown only until you paste your sheet link
const DEMO = "id,title,category,date,summary,content,image\n" +
  [["National",10],["Sports",20],["Education",24],["National",29],["Sports",39],["Education",48]]
  .map(([c,p],i) => `${i+1},Sample ${c} story ${i+1},${c},2026-12-30,This is sample text.,Sample full story.,https://picsum.photos/id/${p}/800/450`).join("\n");
const demo = !SHEET_URL.startsWith("http");

Papa.parse(demo ? DEMO : SHEET_URL, {
  download: !demo, header: true, skipEmptyLines: true,
  complete: ({ data }) => {
    const news = data.filter(n => n.id && n.title).reverse();
    if (id) return article(news.find(n => n.id === id));
    list(news);
    if (news[0]) {
      const b = el("a", "Latest: " + news[0].title, document.getElementById("breaking"));
      b.className = "breaking";
      b.href = "?id=" + encodeURIComponent(news[0].id);
    }
    document.getElementById("search").oninput = e => {
      const q = e.target.value.trim().toLowerCase();
      q ? list(news.filter(n => `${n.title} ${n.summary}`.toLowerCase().includes(q)), "Search results") : list(news);
    };
    const nav = document.getElementById("nav");
    ["All", ...new Set(news.map(n => n.category))].forEach((c, i) => {
      const b = el("button", c, nav);
      if (!i) b.className = "on";
      b.onclick = () => {
        nav.querySelector(".on").className = "";
        b.className = "on";
        c === "All" ? list(news) : list(news.filter(n => n.category === c), c);
      };
    });
  },
  error: () => box.textContent = "News could not load. Check the sheet link."
});
