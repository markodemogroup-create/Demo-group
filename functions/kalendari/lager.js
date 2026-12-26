// A4 download generated from the exact inventory bundled with this Pages deployment.
const extraGlyphs = "ŠšĐđČčĆćŽž×–";
const glyphNames = "Scaron scaron Dcroat dcroat Ccaron ccaron Cacute cacute Zcaron zcaron multiply endash";
function pdfText(value) {
  return "<" + Array.from(String(value), ch => {
    const special = extraGlyphs.indexOf(ch);
    const code = ch.charCodeAt(0);
    const byte = special >= 0 ? 128 + special : code >= 32 && code < 127 ? code : 63;
    return byte.toString(16).padStart(2, "0");
  }).join("") + ">";
}
function amount(para) {
  return (para / 100).toFixed(2).replace(".", ",");
}
function stockList(data) {
  const promo = data.config.promotion;
  const groups = new Map();
  for (const p of Object.values(data.products)) {
    const category = p.priceList?.table || p.type || "Kalendari";
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(p);
  }
  const date = data.config.stockUpdatedAt;
  const stamp = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split("-").reverse().join(".") + "." : "Datum nije naveden";
  const pages = [];
  let commands, y;
  function line(x, baseline, value, size = 9, bold = false) {
    commands.push(`BT /${bold ? "B" : "R"} ${size} Tf 1 0 0 1 ${x} ${baseline} Tm ${pdfText(value)} Tj ET`);
  }
  function newPage() {
    commands = []; pages.push(commands);
    line(36, 804, "DEMO GROUP   /   ŠABAC", 10, true);
    line(36, 769, "Lager kalendara 2027", 24, true);
    line(36, 748, "Stanje na dan " + stamp, 10);
    if (promo) line(186, 748, promo.percent + "% popusta na kalendare do isteka zaliha. Štampa po redovnoj ceni.", 10, true);
    line(36, 724, "Šifra", 9, true); line(102, 724, "Model", 9, true);
    line(251, 724, "Lager (kom.)", 9, true);
    line(335, 724, "Bez štampe (din.)", 9, true);
    line(422, 724, "EUR/kom.", 9, true);
    line(482, 724, "Sa logom (din.)", 9, true);
    line(36, 41, "Cene po komadu bez PDV-a. EUR se odnosi na kalendar bez štampe. Minimum za štampu je 50 komada.", 9);
    commands.push("0.55 G 0.7 w 36 716 m 560 716 l S");
    line(36, 27, "demogroup.rs   |   Količinu i rok potvrđujemo pri upitu.", 9);
    line(515, 27, "Str. " + pages.length, 9);
    y = 698;
  }
  function heading(name) {
    line(36, y, name, 10, true); y -= 16;
  }
  newPage();
  for (const [name, items] of groups) {
    if (y < 80) newPage();
    heading(name);
    for (const item of items) {
      const upcoming = item.arrivalDate;
      if (y < (upcoming ? 70 : 55)) { newPage(); heading(name); }
      line(36, y, String(item.sku).replace(/^(\d{3})(\d{3})$/, "$1 $2"));
      line(102, y, item.name);
      line(251, y, upcoming && !item.stock ? "Najavljen dolazak" : item.manualStatus === "rasprodato" ? "Rasprodato" : Number.isInteger(item.stock) && item.stock >= 0 ? item.stock.toLocaleString("sr-Latn-RS") : "Na upit");
      const group = promo?.groups[item.saleGroup];
      if (item.stock > 0 && item.manualStatus !== "rasprodato") {
        const factor = group ? (100 - promo.percent) / 100 : 1;
        const base = group ? Math.round(group.regularPara * factor) : null;
        line(335, y, base === null ? "Na upit" : amount(base), 9, true);
        line(422, y, (item.price * factor).toFixed(3).replace(/0$/, "").replace(".", ","));
        line(482, y, group?.printPara != null ? amount(base + group.printPara) : "Na upit");
      }
      y -= 15;
      if (upcoming) {
        const date = item.arrivalDate.split("-").reverse().join(".") + ".";
        const qty = Number.isInteger(item.arrivalQuantity) ? ", " + item.arrivalQuantity.toLocaleString("sr-Latn-RS") + " kom." : "";
        line(116, y, "Najavljen dolazak " + date + qty, 8);
        y -= 13;
      }
    }
    y -= 6;
  }

  // PDF uses ASCII commands and hex-encoded glyphs, so byte offsets equal string offsets.
  const encoding = `<< /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [128 ${glyphNames.split(" ").map(n => "/" + n).join(" ")}] >>`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => (5 + 2*i) + " 0 R").join(" ")}] >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding ${encoding} >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding ${encoding} >>`
  ];
  for (const ops of pages) {
    const stream = ops.join("\n") + "\n";
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 3 0 R /B 4 0 R >> >> /Contents ${objects.length + 2} 0 R >>`);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
  }
  let output = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((obj, i) => { offsets.push(output.length); output += `${i+1} 0 obj\n${obj}\nendobj\n`; });
  const xref = output.length;
  output += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  for (const off of offsets) output += String(off).padStart(10, "0") + " 00000 n \n";
  return output + `trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

export async function onRequestGet({ request, env }) {
  const url = new URL("/assets/data/calendar-inventory.json", request.url);
  const response = await env.ASSETS.fetch(url.toString());
  if (!response.ok) return new Response("Lager trenutno nije dostupan.", { status: 503 });
  const data = await response.json();
  const date = data.config.stockUpdatedAt || "2027";
  return new Response(stockList(data), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="DemoGroup-lager-kalendara-' + date.replace(/[^0-9-]/g, "") + '.pdf"',
    "Cache-Control": "no-store"
  }});
}
