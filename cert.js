window.CERT_ENGINE = (function () {
  const PALETTES = {
    standard: {
      bg1: "#F4F6F8", bg2: "#D5DAE1", bg3: "#ECEFF3",
      rim: "#7D8590", ink: "#181A1E", sub: "#4D535E",
      foil1: "#FFFFFF", foil2: "#8E96A2", dark: false
    },
    collector: {
      bg1: "#FBF3DB", bg2: "#DFC070", bg3: "#F5E6B8",
      rim: "#9C7824", ink: "#221A08", sub: "#614B18",
      foil1: "#FFFDF5", foil2: "#B68D2E", dark: false
    },
    archival: {
      bg1: "#EEF3F9", bg2: "#BEC9D6", bg3: "#E3EAF2",
      rim: "#637285", ink: "#111924", sub: "#435266",
      foil1: "#FFFFFF", foil2: "#77889E", dark: false
    },
    custodian: {
      bg1: "#F2F6FF", bg2: "#C7D7F5", bg3: "#EAE4FF",
      rim: "#5B73B8", ink: "#12182B", sub: "#3E4C75",
      foil1: "#FFFFFF", foil2: "#738CD4", dark: false
    },
    former: {
      bg1: "#1C1D22", bg2: "#0B0C0E", bg3: "#16171B",
      rim: "#6E737D", ink: "#F2F3F5", sub: "#9CA1AC",
      foil1: "#D6DBE3", foil2: "#454952", dark: true
    }
  };

  function pad(n) {
    return String(n).padStart(7, "0");
  }

  function cInfo(code) {
    const list = window.COUNTRIES || [];
    return list.find(c => c[0] === code) || ["UN", "🌐", code || "Global"];
  }

  function serialText(rec) {
    if (rec.tier === "custodian") return "#0000000";
    if (rec.tier === "former") return "#" + (rec.ex_code || "EX-001");
    return "#" + pad(rec.num || 1);
  }

  function drawCert(canvas, rec, t) {
    const ctx = canvas.getContext("2d");
    const W = 1080, H = 1440;
    canvas.width = W;
    canvas.height = H;

    const tier = rec.tier || "standard";
    const P = PALETTES[tier] || PALETTES.standard;
    const domain = (window.APP_CONFIG && window.APP_CONFIG.SITE_DOMAIN) || "1DOLLARNOTHING.COM";

    // Metallic multi-stop background
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, P.bg1);
    g.addColorStop(0.45, P.bg2);
    g.addColorStop(0.78, P.bg3);
    g.addColorStop(1, P.bg1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Radial specular highlight
    const sheen = ctx.createRadialGradient(W * 0.28, H * 0.2, 40, W * 0.5, H * 0.5, W * 0.9);
    sheen.addColorStop(0, P.dark ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.68)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // Guilloche rosette watermark
    ctx.save();
    ctx.translate(W / 2, H * 0.53);
    ctx.strokeStyle = P.dark ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.045)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 36; i++) {
      ctx.rotate(Math.PI / 18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 340, 125, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Double engraved frame & corner rivets
    ctx.strokeStyle = P.rim;
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    [[64, 64], [W - 64, 64], [64, H - 64], [W - 64, H - 64]].forEach(([cx, cy]) => {
      ctx.fillStyle = P.rim;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Header
    ctx.textAlign = "center";
    ctx.fillStyle = P.sub;
    ctx.font = "700 22px Inter,sans-serif";
    ctx.fillText(domain, W / 2, 135);

    const tierKey = tier === "custodian" ? "t_cus" : tier === "former" ? "t_ex" : tier === "collector" ? "t_col" : tier === "archival" ? "t_arc" : "t_std";
    ctx.fillStyle = P.rim;
    ctx.font = "700 20px Inter,sans-serif";
    ctx.fillText("— " + t(tierKey) + " —", W / 2, 185);

    // 3D Embossed Null Symbol
    const ny = 350, nr = 76;
    ctx.save();
    ctx.shadowColor = P.dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.24)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(W / 2, ny, nr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 62, ny + 68);
    ctx.lineTo(W / 2 + 62, ny - 68);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = P.foil1;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(W / 2 - 1.5, ny - 1.5, nr, 0, Math.PI * 2);
    ctx.stroke();

    // Main Certificate Title
    ctx.fillStyle = P.ink;
    ctx.font = "400 54px Georgia,serif";
    const mainTitle = tier === "custodian" ? t("c_cur") : tier === "former" ? t("c_ex") : t("c_sub");
    ctx.fillText(mainTitle, W / 2, 510);

    // Serial Number
    ctx.fillStyle = P.sub;
    ctx.font = "700 32px Georgia,serif";
    ctx.fillText(serialText(rec), W / 2, 572);

    // Divider
    ctx.strokeStyle = P.rim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, 618);
    ctx.lineTo(W - 220, 618);
    ctx.stroke();

    // Holder Handle & Country
    const ci = cInfo(rec.country);
    ctx.fillStyle = P.ink;
    ctx.font = "700 52px Inter,sans-serif";
    const hTxt = String(rec.handle || "@anonymous").slice(0, 26);
    ctx.fillText(ci[1] + "  " + hTxt, W / 2, 715);

    ctx.fillStyle = P.sub;
    ctx.font = "600 24px Inter,sans-serif";
    ctx.fillText(ci[2].toUpperCase() + "  •  $" + Number(rec.amount || 1) + " USD", W / 2, 772);

    // Manifesto or Motto
    if (rec.manifesto) {
      ctx.fillStyle = P.ink;
      ctx.font = "italic 28px Georgia,serif";
      const words = String(rec.manifesto).slice(0, 140).split(/\s+/);
      const lines = [];
      let curLine = "";
      words.forEach(w => {
        const test = curLine ? curLine + " " + w : w;
        if (ctx.measureText(test).width > 760) {
          lines.push(curLine);
          curLine = w;
        } else {
          curLine = test;
        }
      });
      if (curLine) lines.push(curLine);
      lines.slice(0, 4).forEach((ln, idx) => {
        ctx.fillText((idx === 0 ? "“" : "") + ln + (idx === lines.length - 1 ? "”" : ""), W / 2, 855 + idx * 40);
      });
    } else {
      ctx.fillStyle = P.sub;
      ctx.font = "italic 26px Georgia,serif";
      ctx.fillText("“" + t("mh") + "”", W / 2, 885);
    }

    // 3D Raised Seal Medallion
    const sy = 1145, sr = 82;
    ctx.save();
    ctx.shadowColor = P.dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    const sg = ctx.createRadialGradient(W / 2 - 24, sy - 24, 10, W / 2, sy, sr);
    sg.addColorStop(0, P.foil1);
    sg.addColorStop(0.55, P.bg2);
    sg.addColorStop(1, P.rim);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(W / 2, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, sy, sr - 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = P.ink;
    ctx.font = "700 26px Inter,sans-serif";
    ctx.fillText("∅", W / 2, sy - 6);
    ctx.font = "700 15px Inter,sans-serif";
    ctx.fillText("VERIFIED", W / 2, sy + 24);

    // Footer Date & Verification Hash
    const dt = (rec.created_at ? new Date(rec.created_at) : new Date()).toISOString().slice(0, 10);
    ctx.fillStyle = P.sub;
    ctx.font = "600 20px Inter,sans-serif";
    ctx.fillText("ISSUED " + dt + " UTC  •  " + t("c_acq").toUpperCase(), W / 2, 1315);

    const hashSeed = String(rec.id || Math.abs((hTxt + dt).split("").reduce((a, c) => ((a << 5) - a) + c.charCodeAt(0), 0)).toString(16)).toUpperCase();
    ctx.font = "400 17px Inter,sans-serif";
    ctx.fillText("VERIFICATION ID: 1DN-" + hashSeed, W / 2, 1352);
  }

  function renderPreview(container, rec, t) {
    const c = document.createElement("canvas");
    drawCert(c, rec, t);
    const img = document.createElement("img");
    img.className = "certimg";
    img.alt = "Certificate";
    img.src = c.toDataURL("image/png");
    container.innerHTML = "";
    container.appendChild(img);
    return c;
  }

  function downloadPNG(rec, t) {
    const c = document.createElement("canvas");
    drawCert(c, rec, t);
    const code = rec.tier === "custodian" ? "0000000" : rec.tier === "former" ? (rec.ex_code || "EX-001") : pad(rec.num || 1);
    const fname = "1DN-" + code + ".png";
    c.toBlob(async blob => {
      if (!blob) return;
      const file = new File([blob], fname, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: fname });
          return;
        } catch (e) {}
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, "image/png");
  }

  return { pad, cInfo, serialText, drawCert, renderPreview, downloadPNG };
})();
