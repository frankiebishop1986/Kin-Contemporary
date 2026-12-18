/* =========================================================
   KIN — CHRISTMAS GIFT POPUP
   Shows "Something worth unwrapping" on a visitor's first page,
   once more if they are still on the site (or come back) 5+
   minutes later, then not again until 24 hours after the first
   showing. Runs until 31 Dec 2026 (off from 1 Jan, Sydney time).
   One of three artworks is picked at random on each showing.

   Preview without waiting:  any page + ?popup=force
   Pick a layout:            &layout=split | corner
   Pick an artwork:          &art=sage | lighthouse | cowgirl
========================================================= */

(function () {

    "use strict";

    var SHOP = "https://kin-contemporary.myshopify.com/collections/";

    var CONFIG = {
        endsAt: Date.parse("2027-01-01T00:00:00+11:00"),   // off from 1 Jan 2027, Sydney
        everyHours: 24,         // a new cycle starts 24 h after the first showing
        secondAfterMin: 5,      // second showing allowed 5 min after the first
        maxPerCycle: 2,
        delayMs: 6000,          // wait before showing...
        scrollShare: 0.35,      // ...or until a third of the page is read
        layout: "split",
        storageKey: "kin-xmas-popup-last-seen",
        links: {
            all: SHOP + "the-christmas-gift-collection",
            under1000: SHOP + "christmas-gifts-under-1000",
            under500: SHOP + "christmas-gifts-under-500"
        },
        artworks: {
            sage: {
                image: "images/christmas-popup-sage.jpg",
                title: "Lilli'O in Sage",
                artist: "Kelly Malkin",
                page: "lillio-in-sage.html"
            },
            lighthouse: {
                image: "images/christmas-popup-lighthouse.jpg",
                title: "Meet Me at the Lighthouse",
                artist: "Federico Boni",
                page: "meet-me-at-the-lighthouse.html"
            },
            cowgirl: {
                image: "images/christmas-popup-cowgirl.jpg",
                title: "High Fashion Cowgirl, limited edition",
                artist: "Jakey Pedro",
                page: "high-fashion-cowgirl-limited.html"
            }
        }
    };


    var params = new URLSearchParams(window.location.search);
    var forced = params.get("popup") === "force";


    // showings in the current 24-hour cycle (older versions stored one number)
    function readShows() {
        try {
            var raw = localStorage.getItem(CONFIG.storageKey);
            if (!raw) return [];
            var list = raw.charAt(0) === "[" ? JSON.parse(raw) : [Number(raw)];
            return list.filter(function (t) { return typeof t === "number" && t > 0; }).sort(function (a, b) { return a - b; });
        } catch (e) {
            return [];
        }
    }

    function shouldShow() {
        if (forced) return true;
        if (params.get("popup") === "off") return false;
        if (Date.now() >= CONFIG.endsAt) return false;
        try { localStorage.setItem("kin-storage-test", "1"); } catch (e) { return false; }
        var shows = readShows(), now = Date.now();
        if (!shows.length || now - shows[0] >= CONFIG.everyHours * 3600000) return true;          // new cycle
        if (shows.length >= CONFIG.maxPerCycle) return false;                                         // already shown twice
        return now - shows[shows.length - 1] >= CONFIG.secondAfterMin * 60000;                        // second time, 5+ min later
    }

    function remember() {
        if (forced) return;
        var shows = readShows(), now = Date.now();
        if (!shows.length || now - shows[0] >= CONFIG.everyHours * 3600000) shows = [];
        shows.push(now);
        try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(shows)); } catch (e) {}
    }


    var CSS = `
.kxp-backdrop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(20,20,20,.55);opacity:0;transition:opacity .45s ease}
.kxp-backdrop.is-open{opacity:1}
.kxp{position:relative;display:flex;width:min(1000px,100%);max-height:calc(100vh - 48px);background:#fff;color:#111;font-family:"Inter",sans-serif;overflow:hidden;transform:translateY(14px);transition:transform .45s ease}
.kxp-backdrop.is-open .kxp{transform:none}
.kxp-text{flex:1 1 44%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:48px 40px}
.kxp-logo{width:46px;margin-bottom:28px}
.kxp-kicker{font-size:11px;font-weight:500;letter-spacing:4px;text-transform:uppercase;margin:0 0 18px}
.kxp-title{font-size:38px;line-height:1.08;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin:0}
.kxp-rule{width:64px;height:2px;background:#111;margin:26px auto}
.kxp-sub{font-size:15px;line-height:1.6;font-weight:300;margin:0 0 30px;max-width:320px}
.kxp-buttons{display:flex;flex-direction:column;gap:10px;width:100%;max-width:320px}
.kxp-btn{display:block;white-space:nowrap;padding:15px 18px;font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;text-decoration:none;border:1px solid #111;transition:background .2s,color .2s}
.kxp-btn--main{background:#111;color:#fff}
.kxp-btn--main:hover{background:#333}
.kxp-btn--line{background:#fff;color:#111}
.kxp-btn--line:hover{background:#111;color:#fff}
.kxp-row{display:flex;gap:10px}
.kxp-row .kxp-btn{flex:1}
.kxp-no{margin-top:22px;background:none;border:0;font:inherit;font-size:11px;font-weight:500;letter-spacing:3px;text-transform:uppercase;color:#777;cursor:pointer}
.kxp-no:hover{color:#111}
.kxp-media{position:relative;flex:1 1 56%;min-height:520px;background:#f4f2ef}
.kxp-media img{position:absolute;inset:18px 18px 42px;width:calc(100% - 36px);height:calc(100% - 60px);object-fit:contain}
.kxp-caption{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:11px;letter-spacing:.5px;color:#555;text-decoration:none}
.kxp-caption:hover{color:#111}
.kxp-caption em{font-style:italic}
.kxp-close{position:absolute;top:12px;right:12px;z-index:2;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.9);cursor:pointer;font-size:0}
.kxp-close::before,.kxp-close::after{content:"";position:absolute;left:11px;top:18px;width:16px;height:1.5px;background:#111}
.kxp-close::before{transform:rotate(45deg)}
.kxp-close::after{transform:rotate(-45deg)}


/* corner: small card, no dark backdrop, page stays usable */
.kxp-backdrop--corner{inset:auto 20px 20px auto;padding:0;background:none}
.kxp--corner{width:400px;max-width:calc(100vw - 40px);flex-direction:column-reverse;box-shadow:0 12px 40px rgba(0,0,0,.18)}
.kxp--corner .kxp-media{flex:none;min-height:0;height:250px;border-left:0;border-bottom:1px solid #eee}
.kxp--corner .kxp-media img{inset:18px 18px 40px;width:calc(100% - 36px);height:calc(100% - 58px)}
.kxp--corner .kxp-caption{bottom:14px}
.kxp--corner .kxp-text{padding:26px 26px 22px}
.kxp--corner .kxp-logo,.kxp--corner .kxp-sub,.kxp--corner .kxp-rule{display:none}
.kxp--corner .kxp-kicker{margin-bottom:10px}
.kxp--corner .kxp-title{font-size:24px;margin-bottom:18px}
.kxp--corner .kxp-btn{padding:12px 10px;letter-spacing:2px}
.kxp--corner .kxp-no{margin-top:14px}

/* tablets and narrow windows: stay side by side, tighter text */
@media (max-width:900px){
  .kxp-text{flex-basis:46%;padding:34px 24px}
  .kxp-logo{display:none}
  .kxp-title{font-size:26px}
  .kxp-rule{margin:16px auto}
  .kxp-sub{font-size:14px;margin-bottom:18px}
  .kxp-btn{letter-spacing:2px;padding:14px 10px}
  .kxp-media{min-height:440px}
}
/* phones: painting on top, as large as the screen allows */
@media (max-width:560px){
  .kxp{flex-direction:column-reverse;max-height:calc(100vh - 24px);overflow-y:auto}
  .kxp-backdrop{padding:12px}
  .kxp-media{flex:none;min-height:0;height:46vh}
  .kxp-media img{inset:12px 12px 34px;width:calc(100% - 24px);height:calc(100% - 46px)}
  .kxp-caption{bottom:10px}
  .kxp-text{padding:20px 20px 16px}
  .kxp-kicker{margin-bottom:10px;font-size:10px}
  .kxp-title{font-size:22px;margin-bottom:16px}
  .kxp-rule,.kxp-sub{display:none}
  .kxp-no{margin-top:12px}
  .kxp-backdrop--corner{inset:auto 12px 12px 12px}
  .kxp--corner{width:auto}
}
@media (prefers-reduced-motion:reduce){.kxp-backdrop,.kxp{transition:none}}
`;


    function pickArtwork() {
        var keys = Object.keys(CONFIG.artworks);
        var wanted = params.get("art");
        var key = keys.indexOf(wanted) >= 0 ? wanted : keys[Math.floor(Math.random() * keys.length)];
        return CONFIG.artworks[key];
    }

    function el(tag, attrs, html) {
        var node = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
        if (html) node.innerHTML = html;
        return node;
    }


    function open() {
        var layout = params.get("layout") || CONFIG.layout;
        var art = pickArtwork();

        var style = el("style", {}, CSS);
        document.head.appendChild(style);

        var backdrop = el("div", { "class": "kxp-backdrop" + (layout === "corner" ? " kxp-backdrop--corner" : "") });
        var box = el("div", {
            "class": "kxp kxp--" + layout,
            role: "dialog",
            "aria-modal": layout === "corner" ? "false" : "true",
            "aria-labelledby": "kxp-title"
        });

        box.innerHTML =
            '<button class="kxp-close" type="button" aria-label="Close">Close</button>' +
            '<div class="kxp-text">' +
                '<img class="kxp-logo" src="images/kinlogo.png" alt="KIN Contemporary">' +
                '<p class="kxp-kicker">The Christmas Gift Collection</p>' +
                '<h2 class="kxp-title" id="kxp-title">Something worth unwrapping</h2>' +
                '<div class="kxp-rule"></div>' +
                '<p class="kxp-sub">Original art and limited editions, chosen for giving.</p>' +
                '<div class="kxp-buttons">' +
                    '<a class="kxp-btn kxp-btn--main" href="' + CONFIG.links.all + '">Discover the selection</a>' +
                    '<div class="kxp-row">' +
                        '<a class="kxp-btn kxp-btn--line" href="' + CONFIG.links.under1000 + '">Under $1,000</a>' +
                        '<a class="kxp-btn kxp-btn--line" href="' + CONFIG.links.under500 + '">Under $500</a>' +
                    '</div>' +
                '</div>' +
                '<button class="kxp-no" type="button">No, thanks</button>' +
            '</div>' +
            '<div class="kxp-media">' +
                '<img src="' + art.image + '" alt="' + art.title + ' by ' + art.artist + '">' +
                '<a class="kxp-caption" href="' + art.page + '"><em>' + art.title + '</em>, ' + art.artist + '</a>' +
            '</div>';

        backdrop.appendChild(box);
        document.body.appendChild(backdrop);
        remember();

        var lastFocus = document.activeElement;
        requestAnimationFrame(function () {
            backdrop.classList.add("is-open");
            if (layout !== "corner") box.querySelector(".kxp-btn--main").focus({ preventScroll: true });
        });

        function close() {
            backdrop.classList.remove("is-open");
            document.removeEventListener("keydown", onKey);
            setTimeout(function () { backdrop.remove(); style.remove(); }, 450);
            if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        }
        function onKey(e) { if (e.key === "Escape") close(); }

        box.querySelector(".kxp-close").addEventListener("click", close);
        box.querySelector(".kxp-no").addEventListener("click", close);
        backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
        document.addEventListener("keydown", onKey);
    }


    function init() {
        if (!shouldShow()) return;
        if (forced) { open(); return; }

        var shown = false;
        function trigger() {
            if (shown) return;
            shown = true;
            window.removeEventListener("scroll", onScroll);
            open();
        }
        function onScroll() {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            if (max > 0 && window.scrollY / max >= CONFIG.scrollShare) trigger();
        }
        setTimeout(trigger, CONFIG.delayMs);
        window.addEventListener("scroll", onScroll, { passive: true });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
