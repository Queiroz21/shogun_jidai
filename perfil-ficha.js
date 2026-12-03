export function formatSheetText({ name, summary, attributesLabel, attributes, resources }) {
  return [
    `FICHA SHINOBI — ${name}`,
    summary,
    "",
    attributesLabel,
    ...attributes.map(({ code, name, value }) => `${code === name ? code : `${code} — ${name}`}: ${value}`),
    ...(resources.length ? ["", "Recursos derivados", ...resources.map(([name, value]) => `${name}: ${value}`)] : [])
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

export async function downloadSheetImage(sheet, radar) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 790;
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
    ctx.fillRect(0, 0, 1080, 790);
    ctx.fillStyle = "#f2eedc";
    ctx.fillRect(12, 12, 1056, 766);
    ctx.fillStyle = "#536255";
    ctx.font = "600 22px system-ui";
    ctx.fillText("Ficha Shinobi", 52, 62);
    ctx.fillStyle = "#263e34";
    ctx.font = "bold 52px Georgia";
    ctx.fillText(sheet.name, 52, 119, 865);
    ctx.font = "22px system-ui";
    ctx.fillText(sheet.summary, 52, 157, 965);

    ctx.fillStyle = "#a33c4e";
    ctx.beginPath();
    ctx.arc(981, 93, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff5ea";
    ctx.font = "34px serif";
    ctx.fillText("忍", 981, 105);
    if (/^data:image\/(jpeg|png);base64,/.test(sheet.avatar ?? "")) {
      const avatar = new Image();
      avatar.src = sheet.avatar;
      await avatar.decode().then(() => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(981, 93, 34, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatar, 947, 59, 68, 68);
        ctx.restore();
      }, () => {});
    }

    sheet.resources.forEach(([name, value], index) => {
      const x = 52 + index * 246;
      ctx.fillStyle = "#e1e5d0";
      ctx.fillRect(x, 190, 230, 92);
      ctx.fillStyle = "#263e34";
      ctx.font = "20px system-ui";
      ctx.fillText(name, x + 115, 225);
      ctx.font = "bold 27px system-ui";
      ctx.fillText(value, x + 115, 261);
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "#263e34";
    ctx.font = "bold 30px Georgia";
    const offset = sheet.resources.length ? 0 : -90;
    ctx.fillText(sheet.attributesLabel, 52, 340 + offset);
    sheet.attributes.forEach(({ code, name, value }, index) => {
      const y = 388 + index * 45 + offset;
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
    ctx.drawImage(image, 568, 304 + offset, 415, 415);
    ctx.textAlign = "center";
    ctx.fillStyle = "#536255";
    ctx.font = "18px system-ui";
    ctx.fillText(sheet.scaleLabel, 775, 740 + offset);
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
