/* =========================================================
   KIN — NEWSLETTER POPUP  (same style as the Christmas popup)
   - until 31 Dec 2026: appears 5 minutes after the visitor has
     seen the Christmas popup (never on the same page as it)
   - from 1 Jan 2027: appears on its own
   - then at most once every 24 hours
   - never again once the visitor subscribes (here or through
     the footer newsletter form)
   - uses the existing Flodesk form ("Join the Kin community")

   Preview without waiting:  any page + ?newsletter=force
   Pick an artwork:          &art=sage | lighthouse | cowgirl
========================================================= */

(function () {

    "use strict";

    var FORM_ID = "6ab345b1c94bc8b0f1ee938d";

    var CONFIG = {
        everyHours: 24,
        afterChristmasMin: 5,                                   // minutes after the Christmas popup
        christmasEndsAt: Date.parse("2027-01-01T00:00:00+11:00"),
        christmasKey: "kin-xmas-popup-last-seen",
        delayMs: 4000,                                          // small pause after the page opens
        seenKey: "kin-newsletter-popup-last-seen",
        subscribedKey: "kin-newsletter-subscribed",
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
    var forced = params.get("newsletter") === "force";

    function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
    function set(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

    function lastTime(key) {
        var raw = get(key);
        if (!raw) return 0;
        try {
            var list = raw.charAt(0) === "[" ? JSON.parse(raw) : [Number(raw)];
            return Math.max.apply(null, list.filter(function (t) { return typeof t === "number"; }).concat([0]));
        } catch (e) { return 0; }
    }

    function markSubscribed() { if (!forced) set(CONFIG.subscribedKey, String(Date.now())); }

    // watch a Flodesk form: a submit, or a click on Subscribe with a valid email typed in
    function watchForm(container) {
        if (!container) return;
        container.addEventListener("submit", markSubscribed, true);
        container.addEventListener("click", function (e) {
            if (!e.target.closest("button")) return;
            var hasEmail = [].some.call(container.querySelectorAll("input"), function (i) {
                return i.offsetParent !== null && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim());
            });
            if (hasEmail) markSubscribed();
        }, true);
    }

    // true = show now; a number = check again in that many ms; false = not on this page
    function check() {
        if (params.get("newsletter") === "off" || params.get("popup") === "off") return false;
        if (get(CONFIG.subscribedKey)) return false;
        if (/utm_source=flodesk|utm_medium=email/i.test(window.location.search)) return false;
        try { localStorage.setItem("kin-storage-test", "1"); } catch (e) { return false; }

        var now = Date.now();
        if (now - lastTime(CONFIG.seenKey) < CONFIG.everyHours * 3600000) return false;
        if (document.querySelector(".kxp-backdrop")) return 30000;          // Christmas popup open right now

        if (now < CONFIG.christmasEndsAt) {
            var xmas = lastTime(CONFIG.christmasKey);
            if (!xmas) return 30000;                                         // Christmas popup comes first
            if (now - xmas >= 24 * 3600000) return 30000;                   // Christmas popup is due again: it goes first
            var wait = xmas + CONFIG.afterChristmasMin * 60000 - now;
            if (wait > 0) return wait + 1000;                                // not yet 5 minutes
        }
        return true;
    }


    var F = ".ff-" + FORM_ID;
    var CSS = `
.kxn-backdrop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(20,20,20,.55);opacity:0;transition:opacity .45s ease}
.kxn-backdrop.is-open{opacity:1}
.kxn{position:relative;display:flex;width:min(1000px,100%);max-height:calc(100vh - 48px);background:#fff;color:#111;font-family:"Inter",sans-serif;overflow:hidden;transform:translateY(14px);transition:transform .45s ease}
.kxn-backdrop.is-open .kxn{transform:none}
.kxn-text{flex:1 1 44%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:44px 40px}
.kxn-logo{width:46px;margin-bottom:26px}
.kxn-kicker{font-size:11px;font-weight:500;letter-spacing:4px;text-transform:uppercase;margin:0 0 18px}
.kxn-title{font-size:34px;line-height:1.08;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin:0}
.kxn-rule{width:64px;height:2px;background:#111;margin:24px auto}
.kxn-sub{font-size:15px;line-height:1.6;font-weight:300;margin:0 0 22px;max-width:330px}
.kxn-form{width:100%;max-width:330px;min-height:150px}
.kxn-no{margin-top:16px;background:none;border:0;font:inherit;font-size:11px;font-weight:500;letter-spacing:3px;text-transform:uppercase;color:#777;cursor:pointer}
.kxn-no:hover{color:#111}
.kxn-media{position:relative;flex:1 1 56%;min-height:520px;background:#f4f2ef}
.kxn-media img{position:absolute;inset:18px 18px 42px;width:calc(100% - 36px);height:calc(100% - 60px);object-fit:contain}
.kxn-caption{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:11px;letter-spacing:.5px;color:#555;text-decoration:none}
.kxn-caption:hover{color:#111}
.kxn-caption em{font-style:italic}
.kxn-close{position:absolute;top:12px;right:12px;z-index:2;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.9);cursor:pointer;font-size:0}
.kxn-close::before,.kxn-close::after{content:"";position:absolute;left:11px;top:18px;width:16px;height:1.5px;background:#111}
.kxn-close::before{transform:rotate(45deg)}
.kxn-close::after{transform:rotate(-45deg)}

/* the Flodesk form, restyled to sit inside the popup */
.kxn-form ${F}__title,.kxn-form ${F}__subtitle{display:none!important}
.kxn-form ${F}__container,.kxn-form ${F}__form{padding:0!important;margin:0!important;max-width:none!important;width:100%!important;background:none!important}
.kxn-form ${F}__content{display:flex!important;flex-direction:column!important;gap:10px!important;width:100%!important}
.kxn-form ${F}__fields{display:flex!important;flex-direction:column!important;gap:10px!important;width:100%!important;margin:0!important}
.kxn-form ${F}__field{width:100%!important;max-width:none!important;margin:0!important;flex:none!important}
.kxn-form ${F}__footer,.kxn-form ${F}__button-wrap{width:100%!important;margin:0!important}
.kxn-form button{width:100%!important;padding:15px 18px!important;font-size:11px!important;font-weight:600!important;letter-spacing:3px!important;text-transform:uppercase!important;border-radius:0!important}

/* tablets and narrow windows: stay side by side, tighter text */
@media (max-width:900px){
  .kxn-text{flex-basis:46%;padding:34px 26px}
  .kxn-logo{display:none}
  .kxn-title{font-size:26px}
  .kxn-rule{margin:16px auto}
  .kxn-sub{font-size:14px;margin-bottom:16px}
  .kxn-media{min-height:440px}
}
/* phones: painting on top, as large as the screen allows */
@media (max-width:560px){
  .kxn{flex-direction:column-reverse;max-height:calc(100vh - 24px);overflow-y:auto}
  .kxn-backdrop{padding:12px}
  .kxn-media{flex:none;min-height:0;height:46vh}
  .kxn-media img{inset:12px 12px 34px;width:calc(100% - 24px);height:calc(100% - 46px)}
  .kxn-caption{bottom:10px}
  .kxn-text{padding:20px 20px 16px}
  .kxn-kicker{margin-bottom:10px;font-size:10px}
  .kxn-title{font-size:22px}
  .kxn-rule,.kxn-sub{display:none}
  .kxn-form{min-height:0;margin-top:14px}
  .kxn-form ${F}__fields{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}
  .kxn-form .kxn-wide{grid-column:1 / -1}
  .kxn-no{margin-top:10px}
}
@media (prefers-reduced-motion:reduce){.kxn-backdrop,.kxn{transition:none}}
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
        if (typeof window.fd !== "function") return;   // Flodesk loader missing on this page
        if (document.querySelector(".kxp-backdrop")) return; // another Kin popup is open

        var art = pickArtwork();
        var style = el("style", {}, CSS);
        document.head.appendChild(style);

        var backdrop = el("div", { "class": "kxn-backdrop" });
        var box = el("div", { "class": "kxn", role: "dialog", "aria-modal": "true", "aria-labelledby": "kxn-title" });

        box.innerHTML =
            '<button class="kxn-close" type="button" aria-label="Close">Close</button>' +
            '<div class="kxn-text">' +
                '<img class="kxn-logo" src="images/kinlogo.png" alt="KIN Contemporary">' +
                '<p class="kxn-kicker">The Kin newsletter</p>' +
                '<h2 class="kxn-title" id="kxn-title">Join the Kin community</h2>' +
                '<div class="kxn-rule"></div>' +
                '<p class="kxn-sub">Exhibition previews, new releases, artist stories and gallery news.</p>' +
                '<div class="kxn-form" id="kxn-fd-form"></div>' +
                '<button class="kxn-no" type="button">No, thanks</button>' +
            '</div>' +
            '<div class="kxn-media">' +
                '<img src="' + art.image + '" alt="' + art.title + ' by ' + art.artist + '">' +
                '<a class="kxn-caption" href="' + art.page + '"><em>' + art.title + '</em>, ' + art.artist + '</a>' +
            '</div>';

        backdrop.appendChild(box);
        document.body.appendChild(backdrop);
        if (!forced) set(CONFIG.seenKey, String(Date.now()));

        window.fd("form", { formId: FORM_ID, containerEl: "#kxn-fd-form" });

        // on phones the email field spans both columns (Flodesk shuffles hidden decoy fields, so find it by its label)
        var tries = 0, tagger = setInterval(function () {
            var fields = box.querySelectorAll('#kxn-fd-form [class*="__field"]');
            fields.forEach(function (f) {
                if (!/__field(\s|$)/.test(f.className) || getComputedStyle(f).display === "none") return;
                var label = f.querySelector("label");
                if (label && /email/i.test(label.innerText)) f.classList.add("kxn-wide");
            });
            if (box.querySelector(".kxn-wide") || ++tries > 40) clearInterval(tagger);
        }, 150);

        // once they subscribe, never show this popup again
        watchForm(box);

        var lastFocus = document.activeElement;
        requestAnimationFrame(function () { backdrop.classList.add("is-open"); });

        function close() {
            backdrop.classList.remove("is-open");
            document.removeEventListener("keydown", onKey);
            setTimeout(function () { backdrop.remove(); style.remove(); }, 450);
            if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        }
        function onKey(e) { if (e.key === "Escape") close(); }

        box.querySelector(".kxn-close").addEventListener("click", close);
        box.querySelector(".kxn-no").addEventListener("click", close);
        backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
        document.addEventListener("keydown", onKey);
    }


    function init() {
        // a sign-up through the footer newsletter form also counts
        watchForm(document.getElementById("fd-form-" + FORM_ID));

        if (forced) { open(); return; }

        function attempt() {
            var r = check();
            if (r === true) open();
            else if (typeof r === "number") setTimeout(attempt, r);
        }
        setTimeout(attempt, CONFIG.delayMs);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
