/* =============================================================================
   Demo Group — calendar-inventory.js
   Availability and retail pricing for the calendar catalogue, read from ONE
   central file the owner edits:

     assets/data/calendar-inventory.json

   Page slots this script fills (all ship hidden and empty):

     <span class="avail" data-avail data-product-id="ikone" hidden></span>
       — compact badge on catalogue/featured cards; when the product is
         sellable, a price line is rendered right after it

     <div class="kal-avail" data-avail-panel data-product-id="ikone" hidden></div>
       — richer block on the product page information panel

   Two ORDER MODES (config.orderMode), so confirmed stock can be switched on
   later without rebuilding commerce:

     "confirmation" (current, owner decision 2026-09-24): every sellable model
       is "Dostupno za poručivanje" unless the owner supplied a positive stock
       figure, displayed as "Na stanju" with quantity. Unknown stock stays null.
       This display does not impose stock caps; no low-stock badges or sold-out states
       or stock caps. Quantity and delivery date are confirmed by Demo Group
       after the order request arrives.
     "stock": the original behaviour —
       stock >  lowStockThreshold                  → "Na stanju"
       0 < stock <= lowStockThreshold              → "Mala količina"
       stock == 0 and arrivalDate (YYYY-MM-DD)     → "Stiže uskoro" + date
       stock == 0 and no arrivalDate               → "Rasprodato"
       A valid manualStatus in the JSON overrides the computed status.

   Commerce switch: config.commercePreview === true enables prices and the cart
   on the whole site (false = availability + inquiries only, no prices, no cart).
   A product is
     sellable  = switch on && commerceEnabled !== false && price is a positive number
     orderable = sellable && (mode "confirmation" || status "na-stanju"/"mala-kolicina")

   Money: config.currency (EUR — the owner's price list is in euros WITHOUT
   20 % VAT, payable in dinars; the site never converts or adds tax itself) and
   config.priceBasis (the short wording shown next to prices). Amounts are
   formatted sr-RS with two decimals: "0,97 EUR".

   This file also publishes the shared API `window.dgInventory` so that
   calendar-cart.js reads the same data from the same single fetch:
     load() / reload()          → Promise resolving to the parsed JSON
     mode(d)                    → "confirmation" | "stock"
     statusFor(e, t, d)         → status key or null
     sellable(d,e) / orderable(d,e) / stockKnown(d,e)
     priceFor(d,e)              → number or null
     formatMoney(n) / currency(d) / priceBasis(d) / confirmNote
     formatDate(s), threshold(d), rootUrl, STATUS

   Fail-safe: if the JSON is missing or invalid, load() rejects, every slot
   stays hidden, and the site behaves exactly as before this feature existed.
   ========================================================================== */
(function () {
  "use strict";

  var script = document.currentScript ||
               document.querySelector('script[src*="calendar-inventory"]');
  if (!script || !script.src) return;

  var dataUrl, rootUrl;
  try {
    dataUrl = new URL("../data/calendar-inventory.json", script.src).href;
    rootUrl = new URL("../../", script.src).href;   /* site root, any page depth */
  } catch (e) { return; }

  var TRUCK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>';

  var STATUS = {
    "dostupno":      { mod: "ok",   card: "Dostupno za poručivanje", panel: "Dostupno za poručivanje" },
    "na-stanju":     { mod: "ok",   card: "Na stanju",     panel: "Na stanju" },
    "mala-kolicina": { mod: "low",  card: "Mala količina", panel: "Mala količina" },
    "stize-uskoro":  { mod: "soon", card: "Stiže uskoro",  panel: "Stiže uskoro" },
    "rasprodato":    { mod: "out",  card: "Rasprodato",    panel: "Trenutno rasprodato" }
  };
  /* the owner-approved sentence shown wherever a purchase is offered */
  var CONFIRM_NOTE = "Količinu i rok isporuke potvrđujemo nakon prijema porudžbine.";

  function isDate(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  /* "2026-09-05" → "05.09.2026." — plain string work, no timezone surprises */
  function formatDate(s) {
    var p = s.split("-");
    return p[2] + "." + p[1] + "." + p[0] + ".";
  }

  var nf;
  try { nf = new Intl.NumberFormat("sr-RS", { minimumFractionDigits: 2, maximumFractionDigits: 3 }); } catch (e) { nf = null; }
  var currencyCode = "EUR";
  function formatMoney(n) {
    var s = nf ? nf.format(n) : n.toFixed(3).replace(/0$/, "").replace(".", ",");
    return s + " " + currencyCode;
  }

  function mode(data) {
    return (data && data.config && data.config.orderMode === "stock") ? "stock" : "confirmation";
  }
  function currency(data) {
    return (data && data.config && typeof data.config.currency === "string" && data.config.currency) ? data.config.currency : "EUR";
  }
  function priceBasis(data) {
    return (data && data.config && typeof data.config.priceBasis === "string") ? data.config.priceBasis : "bez PDV-a";
  }

  function threshold(data) {
    return (data && data.config && typeof data.config.lowStockThreshold === "number")
      ? data.config.lowStockThreshold : 10;
  }

  function sellable(data, entry) {
    return !!(data && data.config && data.config.commercePreview === true &&
              entry && entry.commerceEnabled !== false &&
              typeof entry.price === "number" && entry.price > 0);
  }

  /* data is optional for the legacy "stock" reading; with data the order mode decides */
  function statusFor(entry, thr, data) {
    if (!entry) return null;
    if (data && mode(data) === "confirmation") {
      if (entry.manualStatus === "rasprodato") return "rasprodato";
      if (entry.manualStatus === "stize-uskoro" && isDate(entry.arrivalDate)) return "stize-uskoro";
      if (typeof entry.manualStatus === "string" && STATUS[entry.manualStatus] && entry.manualStatus !== "dostupno" && !sellable(data, entry)) {
        return entry.manualStatus;                 /* an explicit non-selling status still shows on a switched-off model */
      }
      return sellable(data, entry) ? (hasPositiveStock(entry) ? "na-stanju" : "dostupno") : null;
    }
    if (typeof entry.manualStatus === "string" && STATUS[entry.manualStatus]) {
      return entry.manualStatus;
    }
    var stock = entry.stock;
    if (typeof stock !== "number" || isNaN(stock) || stock < 0) return null;
    if (stock > thr) return "na-stanju";
    if (stock > 0) return "mala-kolicina";
    if (isDate(entry.arrivalDate)) return "stize-uskoro";
    return "rasprodato";
  }

  /* true only in "stock" mode with a real non-negative integer stock figure */
  function stockKnown(data, entry) {
    return mode(data) === "stock" && !!entry && typeof entry.stock === "number" && isFinite(entry.stock) && entry.stock >= 0;
  }

  function orderable(data, entry) {
    if (!sellable(data, entry)) return false;
    if (pastArrival(entry) && !hasPositiveStock(entry)) return false;
    if (mode(data) === "confirmation") {
      return Number.isSafeInteger(entry.stock) && entry.stock > 0 &&
        statusFor(entry, threshold(data), data) !== "rasprodato";
    }
    var key = statusFor(entry, threshold(data), data);
    return key === "na-stanju" || key === "mala-kolicina";
  }

  function priceFor(data, entry) {
    return sellable(data,entry) ? euroPrice(entry) : null;
  }
  function euroPrice(entry){
    return onSale(entry) ? Math.round(entry.price * 1000 * (100 - salePercent) / 100) / 1000 : entry.price;
  }

  function hasPositiveStock(entry) {
    return !!entry && typeof entry.stock === "number" && isFinite(entry.stock) &&
      entry.stock > 0 && Math.floor(entry.stock) === entry.stock;
  }

  function pastArrival(entry) {
    if (!entry || !isDate(entry.arrivalDate)) return false;
    var today = new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Belgrade"}).format(new Date());
    return entry.arrivalDate < today;
  }
  function arrivalText(entry) {
    if (!entry || !isDate(entry.arrivalDate)) return "";
    if (pastArrival(entry)) return hasPositiveStock(entry) ? "" : "Stanje na upit";
    var quantity = Number.isInteger(entry.arrivalQuantity) && entry.arrivalQuantity > 0
      ? " — " + entry.arrivalQuantity.toLocaleString("sr-Latn-RS") + " kom." : "";
    return "Najavljen dolazak " + formatDate(entry.arrivalDate) + quantity;
  }

  function availabilityText(label, key, entry) {
    if ((key === "na-stanju" || key === "mala-kolicina") && hasPositiveStock(entry)) {
      return label + " — " + String(entry.stock).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " kom.";
    }
    return label;
  }

  var loadPromise = null;
  function load() {
    if (!loadPromise) {
      var first = window.dgStockStart;
      delete window.dgStockStart;
      loadPromise = (first || fetch(dataUrl, { cache: "no-store" })).then(function (r) {
        if (!r) throw new Error("inventory unavailable");
        if (!r.ok) throw new Error("inventory " + r.status);
        return r.json();
      }).then(function (data) {
        if (!data || typeof data !== "object" || !data.products) {
          throw new Error("inventory malformed");
        }
        Object.values(data.products).forEach(function(p){
          if (typeof p.variant==="string") p.variant=p.variant.replace(/\b7 lista\b/g, "7 listova");
          if (typeof p.url==="string") p.url=p.url.replace(/\/index\.html$/, "/");
        });
        currencyCode = currency(data);
        applyPromotion(data.config.promotion);
        return data;
      });
    }
    return loadPromise;
  }

  // Fixed RSD prices, in para. Catalogue prices in EUR remain independent.
  var regularRates = Object.freeze({wall7:11400,wall4:8000,desk1:9040,desk2:11100,business12:11400,three:13500,logo7:13500,logo4:10000});
  var rates = regularRates, salePercent = 0;
  function applyPromotion(promo) {
    var next = Object.assign({}, regularRates);
    salePercent = promo ? promo.percent : 0;
    if (promo) Object.keys(promo.groups).forEach(function (key) {
      var group = promo.groups[key];
      next[key] = Math.round(group.regularPara * (100 - salePercent) / 100);
      if (key === "wall7") next.logo7 = next[key] + group.printPara;
      if (key === "wall4") next.logo4 = next[key] + group.printPara;
    });
    rates = window.dgInventory.rates = Object.freeze(next);
  }
  function onSale(entry) {
    return !!(salePercent && entry && entry.saleGroup && hasPositiveStock(entry) && entry.manualStatus !== "rasprodato");
  }
  function cartPricePara(id,entry){
    if (entry && entry.saleGroup && !onSale(entry)) return regularRates[entry.saleGroup];
    if(!entry)return null;
    if(entry.type==="zidni" && /-7-lista$/.test(id))return rates.wall7;
    if(entry.type==="zidni" && /-4-lista$/.test(id))return rates.wall4;
    if(entry.type==="stoni")return /-stoni-2$/.test(id)?rates.desk2:rates.desk1;
    if(entry.type==="poslovni" && /-12-lista$/.test(id))return rates.business12;
    if(entry.type==="poslovni" && /-trodelni$/.test(id))return rates.three;
    return null;
  }
  function logoPricePara(id){
    if (/-7-lista$/.test(id)) return rates.logo7;
    if (/-4-lista$/.test(id)) return rates.logo4;
    return null;
  }
  function showLogoPrice(node, id){
    var detail=document.createElement("span");
    detail.className="dg-price-detail";
    detail.textContent="sa logotipom";
    node.append(formatPara(logoPricePara(id))," ",detail);
  }
  // Attach the discount to the base price only. Logo printing is never discounted.
  function showPlainPrice(node,id,entry){
    if(onSale(entry)){
      var tag=document.createElement("span");
      tag.className="dg-sale";
      tag.textContent="−"+salePercent+"%";
      var before=document.createElement("del");
      before.textContent=formatPara(regularRates[entry.saleGroup]);
      node.append(tag," ",before," ",document.createElement("br"));
    }
    node.append(dualPrice(id,entry));
  }
  function dualPrice(id,entry){
    return formatPara(cartPricePara(id,entry))+" · "+formatMoney(euroPrice(entry));
  }
  function formatPara(n){
    var whole=String(Math.floor(n/100)).replace(/\B(?=(\d{3})+(?!\d))/g,".");
    return whole+(n%100?","+String(n%100).padStart(2,"0"):"")+" din.";
  }
  window.dgInventory = {
    rates:rates, onSale:onSale, showPlainPrice:showPlainPrice, logoPricePara:logoPricePara, showLogoPrice:showLogoPrice, dualPrice:dualPrice, cartPricePara:cartPricePara, formatPara:formatPara,
    load: load, statusFor: statusFor, sellable: sellable, orderable: orderable, stockKnown: stockKnown,
    priceFor: priceFor, formatMoney: formatMoney, formatDate: formatDate, mode: mode, currency: currency, priceBasis: priceBasis,
    confirmNote: CONFIRM_NOTE, arrivalText: arrivalText, pastArrival: pastArrival,
    isDate: isDate, threshold: threshold, STATUS: STATUS, rootUrl: rootUrl,
    truckSvg: TRUCK,
    /* fresh read for moments that must not trust the page-load snapshot
       (cart revalidation just before an order is prepared) */
    reload: function () { loadPromise = null; return load(); }
  };

  /* --- slot rendering ------------------------------------------------------ */

  var slots = Array.prototype.slice.call(
    document.querySelectorAll("[data-avail][data-product-id], [data-avail-panel][data-product-id]"));
  if (!slots.length) return;

  function line(parent, className, text) {
    var p = document.createElement("p");
    p.className = className;
    p.textContent = text;
    parent.appendChild(p);
    return p;
  }

  function renderCard(el, key, data, entry) {
    var s = STATUS[key];
    el.className = "avail avail--" + s.mod;
    if (key === "stize-uskoro") {
      el.innerHTML = TRUCK;                      /* fixed trusted markup */
      el.appendChild(document.createTextNode(arrivalText(entry) || s.card));
    } else {
      el.textContent = availabilityText(s.card, key, entry);
      if (hasPositiveStock(entry) && arrivalText(entry)) el.appendChild(document.createTextNode(" · " + arrivalText(entry)));
    }
    el.hidden = false;

    var price = priceFor(data, entry);
    if (price !== null && key !== "rasprodato" && !el.parentNode.querySelector(".card-price")) {
      var pe = document.createElement("span");
      pe.className = "card-price";
      var logo = logoPricePara(el.dataset.productId) && orderable(data,entry) && hasPositiveStock(entry);
      var plainLabel=document.createElement("span");
      plainLabel.className="dg-price-detail";
      plainLabel.textContent="bez štampe";
      showPlainPrice(pe,el.dataset.productId,entry);
      pe.append(" ",plainLabel);
      if(logo){
        var badge=document.createElement("span");
        badge.className="dg-logo-price";
        showLogoPrice(badge,el.dataset.productId);
        el.parentNode.insertBefore(badge,el.nextSibling);
        badge.after(pe);return;
      }
      el.parentNode.insertBefore(pe, el.nextSibling);
      if (key !== "rasprodato") {
        var ask=document.createElement("span");
        ask.className="dg-ask-price";
        ask.textContent="Sa logotipom na upit";
        pe.after(ask);
      }
    }
  }

  function renderPanel(el, key, data, entry) {
    var s = STATUS[key];
    el.className = "kal-avail kal-avail--" + s.mod;
    var confirmation=el.querySelector("[data-order-note]");
    var lines=document.createElement("div");
    if(confirmation){
      el.firstElementChild.replaceWith(lines);
    }else{
      el.textContent="";
      el.appendChild(lines);
    }
    var status = document.createElement("p");
    status.className = "kal-avail__status";
    if (key === "stize-uskoro") {
      status.innerHTML = TRUCK;                  /* fixed trusted markup */
      status.appendChild(document.createTextNode(arrivalText(entry) || s.panel));
    } else {
      status.textContent = availabilityText(s.panel, key, entry);
    }
    lines.appendChild(status);
    if (hasPositiveStock(entry) && arrivalText(entry)) line(lines, "kal-avail__note", arrivalText(entry));
    showStockDate(lines, data.config && data.config.stockUpdatedAt);

    if (key === "dostupno" || (key === "na-stanju" && mode(data) === "confirmation")) {
      if(!confirmation)line(el, "kal-avail__note", CONFIRM_NOTE);
    } else if(confirmation) { confirmation.remove(); }
    if (key === "mala-kolicina") {
      line(el, "kal-avail__note", "Zalihe ovog modela su pri kraju.");
    }
    /* optional owner-written line from the JSON, shown only on product pages */
    if (typeof entry.note === "string" && entry.note.trim()) {
      line(el, "kal-avail__note", entry.note.trim());
    }
    el.hidden = false;
  }

  function showStockDate(parent, date) {
    if (!parent || !isDate(date)) return;
    var note = document.createElement("p");
    note.className = "kal-avail__note";
    note.appendChild(document.createTextNode("Lager ažuriran "));
    var time = document.createElement("time");
    time.dateTime = date;
    time.textContent = formatDate(date);
    note.appendChild(time);
    parent.appendChild(note);
  }

  load().then(function (data) {
    // Keep structured data synchronized with the same fresh inventory as the product page.
    var panel = document.querySelector("[data-avail-panel][data-product-id]");
    var product = panel && data.products[panel.dataset.productId];
    if (product) document.querySelectorAll('script[type="application/ld+json"]').forEach(function(node){
      var info;
      try { info = JSON.parse(node.textContent); } catch (_) { return; }
      if (info["@type"] !== "Product" || !info.offers || info.sku !== product.sku) return;
      info.offers.availability = "https://schema.org/" + (orderable(data, product) ? "InStock" : "OutOfStock");
      var amount = (cartPricePara(panel.dataset.productId,product)/100).toFixed(2);
      info.offers.price = amount;
      if(info.offers.priceSpecification) info.offers.priceSpecification.price = amount;
      node.textContent = JSON.stringify(info);
    });
    var thr = threshold(data);
    var title = document.querySelector(".kal-cat-hero h1");
    if (title) showStockDate(title.parentNode, data.config && data.config.stockUpdatedAt);
    slots.forEach(function (el) {
      var entry = data.products[el.getAttribute("data-product-id")];
      var key = statusFor(entry, thr, data);
      if (!key) { el.hidden=true; return; }
      if (el.hasAttribute("data-avail-panel")) renderPanel(el, key, data, entry);
      else renderCard(el, key, data, entry);
    });
  }).catch(function () { slots.forEach(function(el){el.hidden=true;}); });
})();

