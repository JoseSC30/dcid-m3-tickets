import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createTicketPdf } from "../src/services/pdf.service.js";

test("crea el PDF dentro del directorio configurado para un UUID", async () => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), "ticket-pdf-"));
  const previous = process.env.PDF_DIR;
  process.env.PDF_DIR = folder;
  try {
    const code = randomUUID();
    const filename = await createTicketPdf({
      code,
      event_name: "Evento",
      sector_name: "General",
      order_id: 1,
    });
    assert.equal(filename, path.join(folder, `${code}.pdf`));
    assert.equal((await fs.readFile(filename)).subarray(0, 5).toString(), "%PDF-");
  } finally {
    if (previous === undefined) delete process.env.PDF_DIR;
    else process.env.PDF_DIR = previous;
    await fs.rm(folder, { recursive: true, force: true });
  }
});

test("rechaza códigos que no sean UUID v4 antes de escribir archivos", async () => {
  await assert.rejects(createTicketPdf({ code: "../entrada" }), /Código de entrada inválido/);
});
