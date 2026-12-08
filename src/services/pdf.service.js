import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import PDFDocument from "pdfkit";
export async function createTicketPdf({
  code,
  event_name,
  sector_name,
  order_id,
}) {
  if (typeof code !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(code)) {
    throw new Error("Código de entrada inválido");
  }
  const folder = path.resolve(process.env.PDF_DIR || "./pdfs");
  // PDF_DIR es configuración del servidor, no entrada de la solicitud.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await fs.promises.mkdir(folder, { recursive: true });
  const filename = path.join(folder, code + ".pdf");
  const qr = await QRCode.toBuffer(code, {
    type: "png",
    margin: 2,
    width: 300,
  });
  await new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ size: "A5", margin: 35 });
    // El nombre se construye con un UUID validado dentro de PDF_DIR.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    const stream = fs.createWriteStream(filename);
    pdf.pipe(stream);
    pdf.fontSize(22).text("EntradasYa");
    pdf
      .moveDown()
      .fontSize(12)
      .text("Evento: " + event_name)
      .text("Sector: " + sector_name)
      .text("Orden: " + order_id)
      .text("Código: " + code);
    pdf.moveDown().image(qr, { width: 190 });
    pdf.end();
    stream.once("finish", resolve);
    stream.once("error", reject);
    pdf.once("error", reject);
  });
  return filename;
}
