export function getSheetSpecialty(skills) {
  const categories = new Set(["fisico", "chakra", "mental", "kkg", "doujutsu", "jinchuuriki"]);
  const byId = new Map(skills.map(skill => [skill.id, skill]));
  const pointsByBranch = new Map();
  for (const skill of skills) {
    const level = Number(skill.level);
    if (!Number.isFinite(level) || level <= 0) continue;

    let branch = skill;
    const seen = new Set();
    while (branch && !seen.has(branch.id)) {
      seen.add(branch.id);
      if (categories.has(String(branch.parent).toLowerCase())) {
        pointsByBranch.set(branch.id, (pointsByBranch.get(branch.id) ?? 0) + level);
        break;
      }
      branch = byId.get(branch.parent);
    }
  }
  const highest = Math.max(0, ...pointsByBranch.values());
  const leaders = [...pointsByBranch].filter(([, points]) => points === highest);
  return leaders.map(([id]) => byId.get(id).name || id).sort((a, b) => a.localeCompare(b, "pt-BR")).join(" / ") || "—";
}

function sheetDetails({ specialty, affiliation }) {
  return [["Especialidade", specialty], ["Rank", "-"], ["Filiação", affiliation]];
}

export function formatSheetText(sheet) {
  const { name, summary, attributesLabel, attributes, resources } = sheet;
  return [
    `FICHA SHINOBI — ${name}`,
    summary,
    ...sheetDetails(sheet).map(([label, value]) => `${label}: ${value}`),
    "",
    attributesLabel,
    ...attributes.map(({ code, name, value }) => `${code === name ? code : `${code} — ${name}`}: ${value}`),
    ...(resources.length ? ["", "Recursos derivados", ...resources.map(([name, value]) => `${name}: ${value}`)] : []),
    ...(sheet.skills ? ["", "Skills", ...(sheet.skills.length
      ? sheet.skills.map(({ name, level, max }) => `- ${name} — nível ${level}${max ? `/${max}` : ""}`) : ["Nenhuma"])] : []),
    ...(sheet.jutsus ? ["", "Jutsus", ...(sheet.jutsus.length ? sheet.jutsus.map(jutsu => `- ${jutsu}`) : ["Nenhum registrado"])] : []),
    ...(sheet.cao ? ["", `EXTRA — Parceiro canino: ${sheet.cao.name}`, sheet.cao.summary,
      ...[...sheet.cao.attributes, ...sheet.cao.resources].map(([name, value]) => `${name}: ${value}`)] : [])
  ].join("\n");
}

export async function prepareAvatar(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error("Escolha uma imagem de até 10 MB.");
  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10];
  const isPng = png.every((byte, index) => signature[index] === byte);
  const isJpeg = signature[0] === 255 && signature[1] === 216 && signature[2] === 255;
  if (!isPng && !isJpeg) throw new Error("Escolha uma imagem JPG ou PNG válida.");

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f2eedc";
    ctx.fillRect(0, 0, 192, 192);
    ctx.drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2,
      size, size, 0, 0, 192, 192);
    return canvas.toDataURL("image/jpeg", .86);
  } catch {
    throw new Error("Não foi possível abrir essa imagem. Escolha outro JPG ou PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Faixa extra abaixo da ficha, só para quem tem parceiro canino.
async function drawCao(ctx, cao) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#668572";
  ctx.fillRect(52, 1040, 976, 3);
  ctx.fillStyle = "#536255";
  ctx.font = "600 22px system-ui";
  ctx.fillText("Extra · Parceiro canino", 52, 1086);
  ctx.fillStyle = "#263e34";
  ctx.font = "bold 42px Georgia";
  ctx.fillText(cao.name, 52, 1134, 710);
  ctx.font = "20px system-ui";
  ctx.fillText(cao.summary, 52, 1166, 710);

  ctx.textAlign = "center";
  cao.attributes.forEach(([code, value], index) => {
    const x = 52 + index % 4 * 179;
    const y = 1186 + Math.floor(index / 4) * 54;
    ctx.fillStyle = "#e1e5d0";
    ctx.fillRect(x, y, 168, 46);
    ctx.fillStyle = "#6f3744";
    ctx.font = "bold 20px system-ui";
    ctx.fillText(code, x + 50, y + 30);
    ctx.fillStyle = "#263e34";
    ctx.font = "bold 22px system-ui";
    ctx.fillText(value, x + 120, y + 30);
  });

  ctx.fillStyle = "#668572";
  ctx.fillRect(800, 1062, 228, 228);
  ctx.fillStyle = "#dedfc9";
  ctx.fillRect(806, 1068, 216, 216);
  ctx.fillStyle = "#a33c4e";
  ctx.font = "80px serif";
  ctx.fillText("犬", 914, 1205);
  if (/^data:image\/(jpeg|png);base64,/.test(cao.foto ?? "")) {
    const foto = new Image();
    foto.src = cao.foto;
    await foto.decode().then(() => ctx.drawImage(foto, 806, 1068, 216, 216), () => {});
  }

  cao.resources.forEach(([name, value], index) => {
    const x = 52 + index * 246;
    ctx.fillStyle = "#e1e5d0";
    ctx.fillRect(x, 1312, 230, 76);
    ctx.fillStyle = "#263e34";
    ctx.font = "20px system-ui";
    ctx.fillText(name, x + 115, 1342);
    ctx.font = "bold 25px system-ui";
    ctx.fillText(value, x + 115, 1374);
  });
}

export async function downloadSheetImage(sheet, radar) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = sheet.cao ? 1420 : 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  const radarCopy = radar.cloneNode(true);
  radarCopy.setAttribute("width", "400");
  radarCopy.setAttribute("height", "400");
  const radarSource = new XMLSerializer().serializeToString(radarCopy);
  const radarUrl = URL.createObjectURL(new Blob([radarSource], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = radarUrl;
    await image.decode();

    ctx.fillStyle = "#668572";
    ctx.fillRect(0, 0, 1080, canvas.height);
    ctx.fillStyle = "#f2eedc";
    ctx.fillRect(12, 12, 1056, canvas.height - 24);
    ctx.fillStyle = "#536255";
    ctx.font = "600 22px system-ui";
    ctx.fillText("Ficha Shinobi", 52, 62);
    ctx.fillStyle = "#263e34";
    ctx.font = "bold 52px Georgia";
    ctx.fillText(sheet.name, 52, 119, 710);
    ctx.font = "22px system-ui";
    ctx.fillText(sheet.summary, 52, 157, 710);

    sheetDetails(sheet).forEach(([label, value], index) => {
      const y = 181 + index * 36;
      ctx.fillStyle = "#e1e5d0";
      ctx.fillRect(52, y, 705, 30);
      ctx.fillStyle = "#263e34";
      ctx.font = "bold 18px system-ui";
      ctx.fillText(label, 64, y + 21);
      ctx.font = "20px system-ui";
      ctx.fillText(value, 190, y + 22, 550);
    });

    ctx.fillStyle = "#668572";
    ctx.fillRect(800, 52, 228, 228);
    ctx.fillStyle = "#dedfc9";
    ctx.fillRect(806, 58, 216, 216);
    ctx.textAlign = "center";
    ctx.fillStyle = "#a33c4e";
    ctx.font = "80px serif";
    ctx.fillText("忍", 914, 195);
    if (/^data:image\/(jpeg|png);base64,/.test(sheet.avatar ?? "")) {
      const avatar = new Image();
      avatar.src = sheet.avatar;
      await avatar.decode().then(() => {
        ctx.drawImage(avatar, 806, 58, 216, 216);
      }, () => {});
    }

    sheet.resources.forEach(([name, value], index) => {
      const x = 52 + index * 246;
      ctx.fillStyle = "#e1e5d0";
      ctx.fillRect(x, 321, 230, 92);
      ctx.fillStyle = "#263e34";
      ctx.font = "20px system-ui";
      ctx.fillText(name, x + 115, 356);
      ctx.font = "bold 27px system-ui";
      ctx.fillText(value, x + 115, 392);
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "#263e34";
    ctx.font = "bold 30px Georgia";
    const offset = sheet.resources.length ? 160 : 95;
    ctx.fillText(sheet.attributesLabel, 52, 340 + offset);
    sheet.attributes.forEach(({ code, name, value }, index) => {
      const y = 388 + index * 53 + offset;
      ctx.fillStyle = "#6f3744";
      ctx.font = "bold 20px system-ui";
      ctx.fillText(code, 52, y);
      ctx.fillStyle = "#263e34";
      ctx.font = "20px system-ui";
      if (code !== name) ctx.fillText(name, 113, y, 300);
      ctx.textAlign = "right";
      ctx.font = "bold 22px system-ui";
      ctx.fillText(value, 490, y);
      ctx.textAlign = "left";
      ctx.fillStyle = "#bcc6af";
      ctx.fillRect(52, y + 12, 438, 1);
    });
    ctx.drawImage(image, 538, 326 + offset, 478, 478);
    ctx.textAlign = "center";
    ctx.fillStyle = "#536255";
    ctx.font = "18px system-ui";
    ctx.fillText(sheet.scaleLabel, 777, 835 + offset);
    if (sheet.cao) await drawCao(ctx, sheet.cao);
  } finally {
    URL.revokeObjectURL(radarUrl);
  }

  const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (!png) throw new Error("Falha ao gerar PNG");

  const url = URL.createObjectURL(png);
  const link = document.createElement("a");
  link.href = url;
  const filename = sheet.name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  link.download = `ficha-${filename || "shinobi"}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
