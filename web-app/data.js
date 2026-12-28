/* Parikshawala — Bilingual Seed Data, CSV Parser & Helpers (Offline-ready) */
(function () {
  "use strict";

  const BAD_CELL_RE = /^#(VALUE!|N\/A|REF!|NAME\?|DIV\/0!|NUM!|NULL!)$/i;

  function cleanCell(v) {
    const s = String(v == null ? "" : v).trim();
    return BAD_CELL_RE.test(s) ? "" : s;
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let val = "";
    let inQuotes = false;
    const s = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "");
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (inQuotes) {
        if (c === '"') {
          if (s[i + 1] === '"') {
            val += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          val += c;
        }
      } else if (c === '"' && !val) {
        inQuotes = true;
      } else if (c === ",") {
        row.push(val);
        val = "";
      } else if (c === "\n") {
        row.push(val);
        rows.push(row);
        row = [];
        val = "";
      } else {
        val += c;
      }
    }
    if (val || row.length) {
      row.push(val);
      rows.push(row);
    }
    return rows;
  }

  function normHeader(h) {
    return String(h == null ? "" : h)
      .replace(/^\uFEFF/, "")
      .trim()
      .toLowerCase()
      .replace(/[\s_\-./()]+/g, "");
  }

  function findCol(headers, aliases, startFrom, endBefore) {
    const start = Math.max(0, startFrom || 0);
    const end = endBefore != null ? Math.min(headers.length, endBefore) : headers.length;
    for (let i = 0; i < aliases.length; i++) {
      const target = normHeader(aliases[i]);
      for (let j = start; j < end; j++) {
        if (headers[j] === target) return j;
      }
    }
    return -1;
  }

  function findAllCols(headers, aliases) {
    const targets = new Set(aliases.map(normHeader));
    const found = [];
    for (let j = 0; j < headers.length; j++) {
      if (targets.has(headers[j])) found.push(j);
    }
    return found;
  }

  function hasDevanagari(s) {
    return /[\u0900-\u097F]/.test(String(s || ""));
  }

  function normalizeAnswer(raw) {
    let ans = cleanCell(raw)
      .toUpperCase()
      .replace(/[().\s:]/g, "")
      .replace(/^(OPTION|OPT|ANS|ANSWER|CORRECT)/, "");
    const hiMap = { "ए": "A", "अ": "A", "बी": "B", "ब": "B", "सी": "C", "स": "C", "डी": "D", "द": "D", "ई": "E" };
    if (hiMap[ans]) return hiMap[ans];
    if ("12345".includes(ans) && ans.length === 1) {
      return "ABCDE"[Number(ans) - 1];
    }
    if (ans.length > 1 && "ABCDE".includes(ans[0]) && !/[A-Z]/.test(ans[1])) {
      return ans[0];
    }
    return "ABCDE".includes(ans) && ans.length === 1 ? ans : "";
  }

  function buildBlockMap(head, startFrom, endBefore) {
    return {
      subject: findCol(head, ["subject", "sub", "category", "विषय"], startFrom, endBefore),
      chapter: findCol(head, ["chapter", "topic", "set", "unit", "अध्याय", "पाठ"], startFrom, endBefore),
      question: findCol(head, ["question", "questionen", "ques", "q", "mcq", "प्रश्न"], startFrom, endBefore),
      optionA: findCol(head, ["optiona", "optionaen", "opta", "a", "option1", "opt1", "विकल्पa"], startFrom, endBefore),
      optionB: findCol(head, ["optionb", "optionben", "optb", "b", "option2", "opt2", "विकल्पb"], startFrom, endBefore),
      optionC: findCol(head, ["optionc", "optioncen", "optc", "c", "option3", "opt3", "विकल्पc"], startFrom, endBefore),
      optionD: findCol(head, ["optiond", "optionden", "optd", "d", "option4", "opt4", "विकल्पd"], startFrom, endBefore),
      optionE: findCol(head, ["optione", "optioneen", "opte", "e", "option5", "opt5", "विकल्पe"], startFrom, endBefore),
      answer: findCol(head, ["answer", "ans", "correct", "correctanswer", "rightanswer", "key", "उत्तर"], startFrom, endBefore),
      explanation: findCol(head, ["explanation", "explanationen", "exp", "solution", "sol", "note", "व्याख्या"], startFrom, endBefore),
      exam: findCol(head, ["exam", "tag", "source", "pyq", "परीक्षा"], startFrom, endBefore),
      year: findCol(head, ["year", "yr", "वर्ष"], startFrom, endBefore)
    };
  }

  function parseSpreadsheetRows(parsed, opts) {
    if (!parsed || !parsed.length) return { items: [], skipped: 0, hasBilingual: false };
    const o = opts || {};
    const defaultSubject = cleanCell(o.defaultSubject) || "Imported";
    const defaultChapter = cleanCell(o.defaultChapter) || "General";
    const sourceLabel = cleanCell(o.sourceLabel) || "File Import";
    const tagPrefix = cleanCell(o.tagPrefix) || "imp";

    // Find the header row (usually row 0, or first non-empty row within top 5 rows)
    let headerIdx = -1;
    for (let r = 0; r < Math.min(5, parsed.length); r++) {
      const rowNorm = (parsed[r] || []).map(normHeader);
      if (
        findCol(rowNorm, ["question", "ques", "q", "mcq", "प्रश्न", "questionen"]) >= 0 &&
        (findCol(rowNorm, ["optiona", "opta", "a", "option1", "opt1", "optionaen"]) >= 0 ||
          findCol(rowNorm, ["answer", "ans", "correct", "correctanswer", "उत्तर"]) >= 0)
      ) {
        headerIdx = r;
        break;
      }
    }
    if (headerIdx < 0) headerIdx = 0;

    const head = (parsed[headerIdx] || []).map(normHeader);
    const qCols = findAllCols(head, ["question", "questionen", "ques", "q", "mcq", "प्रश्न"]);
    const isSideBySide = qCols.length >= 2;

    // Split into block 1 and optional side-by-side block 2 (e.g., EN cols 0..11, HI cols 12..20)
    let splitAt = head.length;
    if (isSideBySide) {
      const secondQ = qCols[1];
      // If a `topic`/`chapter`/`subject` header sits immediately before the 2nd Question column, include it in block 2
      splitAt = secondQ;
      const prevNorm = secondQ > 0 ? head[secondQ - 1] : "";
      if (["topic", "chapter", "subject", "sub", "category", "set", "unit"].includes(prevNorm)) {
        splitAt = secondQ - 1;
      }
    }

    const colMap = buildBlockMap(head, 0, splitAt);
    const hiBlock = isSideBySide ? buildBlockMap(head, splitAt, head.length) : null;

    // Explicit *_HI columns (single-block bilingual sheets)
    const expHiCols = {
      chapter: findCol(head, ["topichi", "chapterhi", "विषयहिंदी", "अध्यायहिंदी"]),
      question: findCol(head, ["questionhi", "qhi", "queshi", "hindi", "प्रश्नहिंदी"]),
      optionA: findCol(head, ["optionahi", "optahi", "ahi"]),
      optionB: findCol(head, ["optionbhi", "optbhi", "bhi"]),
      optionC: findCol(head, ["optionchi", "optchi", "chi"]),
      optionD: findCol(head, ["optiondhi", "optdhi", "dhi"]),
      optionE: findCol(head, ["optionehi", "optehi", "ehi"]),
      answer: findCol(head, ["answerhi", "anshi"]),
      explanation: findCol(head, ["explanationhi", "exphi", "solutionhi"])
    };

    // If multi-sheet workbook has no Subject column and sheet name represents the subject (e.g., Physics/Chemistry/Biology/Environment)
    const resolvedDefaultSubject =
      colMap.subject < 0 && o.sheetAsSubject ? (cleanCell(o.sheetName) || defaultSubject) : defaultSubject;
    const resolvedDefaultChapter =
      colMap.subject < 0 && o.sheetAsSubject ? "General" : defaultChapter;

    const getCell = (row, idx) => (idx >= 0 ? cleanCell(row[idx]) : "");

    const items = [];
    let skipped = 0;
    let bilingualCount = 0;

    for (let r = headerIdx + 1; r < parsed.length; r++) {
      const row = parsed[r] || [];
      if (!row.length) continue;
      let anyNonEmpty = false;
      for (let c = 0; c < row.length; c++) {
        if (row[c] != null && String(row[c]).trim() !== "") { anyNonEmpty = true; break; }
      }
      if (!anyNonEmpty) continue;

      const f1 = (key) => getCell(row, colMap[key]);
      const f2 = (key) => {
        if (hiBlock && hiBlock[key] >= 0) return getCell(row, hiBlock[key]);
        if (expHiCols[key] >= 0) return getCell(row, expHiCols[key]);
        return "";
      };

      let q1 = f1("question");
      let q2 = f2("question");
      let o1 = { A: f1("optionA"), B: f1("optionB"), C: f1("optionC"), D: f1("optionD"), E: f1("optionE") };
      let o2 = {
        A: f2("optionA"), B: f2("optionB"), C: f2("optionC"), D: f2("optionD"), E: f2("optionE")
      };
      let e1 = f1("explanation");
      let e2 = f2("explanation");
      let ch1 = f1("chapter");
      let ch2 = f2("chapter");

      // Ensure English is stored in `en` and Hindi in `hi` even if a sheet puts Hindi first
      if (q1 && q2 && hasDevanagari(q1) && !hasDevanagari(q2)) {
        const tq = q1; q1 = q2; q2 = tq;
        const to = o1; o1 = o2; o2 = to;
        const te = e1; e1 = e2; e2 = te;
        const tc = ch1; ch1 = ch2; ch2 = tc;
      }

      const qEnText = q1 || q2;
      const qHiText = q2 || q1;
      const optsEn = {
        A: o1.A || o2.A, B: o1.B || o2.B, C: o1.C || o2.C, D: o1.D || o2.D, E: o1.E || o2.E
      };
      const optsHi = {
        A: o2.A || o1.A, B: o2.B || o1.B, C: o2.C || o1.C, D: o2.D || o1.D, E: o2.E || o1.E
      };

      const ans = normalizeAnswer(f1("answer")) || normalizeAnswer(f2("answer"));
      if (!qEnText || !ans || (!optsEn[ans] && !optsHi[ans])) {
        skipped++;
        continue;
      }

      if (q1 && q2 && q1 !== q2) bilingualCount++;

      const subject = f1("subject") || resolvedDefaultSubject;
      const chapter = ch1 || ch2 || resolvedDefaultChapter;
      const examRaw = f1("exam");
      const yearRaw = f1("year");
      let examTag = examRaw;
      if (yearRaw && !examRaw.includes(yearRaw)) {
        examTag = examRaw ? `${examRaw} (${yearRaw})` : yearRaw;
      }
      const expEn = e1 || e2;
      const expHi = e2 || e1;
      const id =
        tagPrefix +
        "_" +
        (subject + "_" + chapter + "_" + qEnText.slice(0, 24))
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "") +
        "_" +
        r;

      items.push({
        id,
        folderId: "imported",
        fileId: subject.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "general",
        subject,
        chapter,
        chapterHi: ch2 && ch2 !== ch1 ? ch2 : "",
        exam: examTag || sourceLabel,
        en: { q: qEnText, o: optsEn, e: expEn },
        hi: { q: qHiText, o: optsHi, e: expHi },
        ans
      });
    }
    return { items, skipped, hasBilingual: bilingualCount > 0, bilingualCount };
  }

  function parseTSV(text) {
    const lines = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n");
    return lines.map((line) => line.split("\t"));
  }

  function rowsToQuestions(csvText, sourceLabel) {
    const parsed = parseCSV(csvText);
    return parseSpreadsheetRows(parsed, {
      defaultSubject: "General",
      defaultChapter: "Imported Set",
      sourceLabel: sourceLabel || "CSV Import",
      tagPrefix: "csv"
    });
  }

  /* Pure-JS offline ZIP reader (Central Directory + built-in DecompressionStream) for .xlsx/.xlsm */
  function readU16(view, off) { return view.getUint16(off, true); }
  function readU32(view, off) { return view.getUint32(off, true); }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("This browser/WebView does not support deflate decompression. Please save the file as .csv.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    const outBuf = await new Response(stream).arrayBuffer();
    return new Uint8Array(outBuf);
  }

  async function readZipEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // Find End of Central Directory signature (0x06054b50)
    const minOff = Math.max(0, bytes.length - 65557);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (readU32(view, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Not a valid .xlsx file (ZIP header missing).");

    const cdCount = readU16(view, eocd + 10);
    const cdOffset = readU32(view, eocd + 16);
    const dec = new TextDecoder("utf-8");
    const entries = {};
    let ptr = cdOffset;

    for (let i = 0; i < cdCount; i++) {
      if (ptr + 46 > bytes.length || readU32(view, ptr) !== 0x02014b50) break;
      const method = readU16(view, ptr + 10);
      const compSize = readU32(view, ptr + 20);
      const nameLen = readU16(view, ptr + 28);
      const extraLen = readU16(view, ptr + 30);
      const commentLen = readU16(view, ptr + 32);
      const localOff = readU32(view, ptr + 42);
      const name = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      entries[name] = async () => {
        if (localOff + 30 > bytes.length || readU32(view, localOff) !== 0x04034b50) {
          throw new Error("Corrupted ZIP entry: " + name);
        }
        const lNameLen = readU16(view, localOff + 26);
        const lExtraLen = readU16(view, localOff + 28);
        const dataStart = localOff + 30 + lNameLen + lExtraLen;
        const slice = bytes.subarray(dataStart, dataStart + compSize);
        if (method === 0) return dec.decode(slice);
        if (method === 8) return dec.decode(await inflateRaw(slice));
        throw new Error("Unsupported ZIP compression method (" + method + ") in " + name);
      };
    }
    return entries;
  }

  function colLettersToIndex(ref) {
    const m = String(ref || "").match(/^([A-Z]+)/i);
    if (!m) return -1;
    const s = m[1].toUpperCase();
    let idx = 0;
    for (let i = 0; i < s.length; i++) {
      idx = idx * 26 + (s.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function parseXmlDoc(xmlStr) {
    return new DOMParser().parseFromString(xmlStr, "application/xml");
  }

  function getTagText(node, localName) {
    if (!node) return "";
    const parts = [];
    const list = node.getElementsByTagName("*");
    for (let i = 0; i < list.length; i++) {
      if (list[i].localName === localName) {
        parts.push(list[i].textContent || "");
      }
    }
    return parts.join("");
  }

  function normZipPath(target) {
    let p = String(target || "").replace(/^\/+/, "");
    if (!p.startsWith("xl/")) p = "xl/" + p.replace(/^\.\//, "");
    // Resolve simple ../ segments
    const segs = [];
    p.split("/").forEach((part) => {
      if (part === "..") segs.pop();
      else if (part && part !== ".") segs.push(part);
    });
    return segs.join("/");
  }

  function yieldUi() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  function readFileBuffer(file, onByteProgress) {
    if (typeof FileReader === "undefined") {
      return file.arrayBuffer();
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onByteProgress === "function") {
          onByteProgress(ev.loaded, ev.total);
        }
      };
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error("Could not read file."));
      reader.readAsArrayBuffer(file);
    });
  }

  async function parseXlsxBuffer(arrayBuffer, fileName, onProgress) {
    const report = (pct, msg) => { if (typeof onProgress === "function") onProgress(pct, msg); };
    report(14, "Unzipping workbook...");
    await yieldUi();

    const entries = await readZipEntries(arrayBuffer);
    const baseName = String(fileName || "Excel Pack").replace(/\.(xlsx|xlsm)$/i, "");

    // 1. Shared strings lookup table
    const shared = [];
    if (entries["xl/sharedStrings.xml"]) {
      report(20, "Loading shared strings...");
      await yieldUi();
      const ssDoc = parseXmlDoc(await entries["xl/sharedStrings.xml"]());
      const nodes = ssDoc.getElementsByTagName("*");
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].localName === "si") {
          shared.push(getTagText(nodes[i], "t"));
        }
      }
    }

    // 2. Map sheets via workbook.xml + workbook.xml.rels
    report(26, "Reading sheet list...");
    await yieldUi();
    const rels = {};
    if (entries["xl/_rels/workbook.xml.rels"]) {
      const relDoc = parseXmlDoc(await entries["xl/_rels/workbook.xml.rels"]());
      const nodes = relDoc.getElementsByTagName("*");
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].localName === "Relationship") {
          const rid = nodes[i].getAttribute("Id");
          const tgt = nodes[i].getAttribute("Target");
          if (rid && tgt) rels[rid] = normZipPath(tgt);
        }
      }
    }

    let sheetDefs = [];
    if (entries["xl/workbook.xml"]) {
      const wbDoc = parseXmlDoc(await entries["xl/workbook.xml"]());
      const nodes = wbDoc.getElementsByTagName("*");
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].localName === "sheet") {
          const name = nodes[i].getAttribute("name") || ("Sheet " + (sheetDefs.length + 1));
          const rid =
            nodes[i].getAttribute("r:id") ||
            nodes[i].getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
          const path = rid && rels[rid] ? rels[rid] : "";
          if (path && entries[path]) sheetDefs.push({ name, path });
        }
      }
    }

    if (!sheetDefs.length) {
      const fallback = Object.keys(entries)
        .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
        .sort();
      sheetDefs = fallback.map((path, i) => ({ name: "Sheet " + (i + 1), path }));
    }

    if (!sheetDefs.length) {
      throw new Error("No worksheets found inside this Excel file.");
    }

    // 3. Parse every worksheet
    const sheets = [];
    for (let s = 0; s < sheetDefs.length; s++) {
      const def = sheetDefs[s];
      const basePct = 30 + Math.round((s / sheetDefs.length) * 65);
      report(basePct, `Parsing sheet ${s + 1}/${sheetDefs.length}: ${def.name}...`);
      await yieldUi();

      const wsDoc = parseXmlDoc(await entries[def.path]());
      const rows = [];
      const allNodes = wsDoc.getElementsByTagName("*");

      for (let i = 0; i < allNodes.length; i++) {
        const el = allNodes[i];
        if (el.localName !== "row") continue;
        const rowArr = [];
        const children = el.children || [];
        let fallbackCol = 0;
        for (let c = 0; c < children.length; c++) {
          const cell = children[c];
          if (cell.localName !== "c") continue;
          const ref = cell.getAttribute("r");
          const colIdx = ref ? colLettersToIndex(ref) : fallbackCol;
          fallbackCol = colIdx + 1;
          const type = cell.getAttribute("t") || "";
          let val = "";
          if (type === "s") {
            const vNode = Array.from(cell.children || []).find((n) => n.localName === "v");
            const sIdx = vNode ? Number(vNode.textContent) : -1;
            val = sIdx >= 0 && shared[sIdx] != null ? shared[sIdx] : "";
          } else if (type === "inlineStr") {
            val = getTagText(cell, "t");
          } else {
            const vNode = Array.from(cell.children || []).find((n) => n.localName === "v");
            val = vNode ? vNode.textContent || "" : "";
            if (type === "b") val = val === "1" ? "TRUE" : "FALSE";
          }
          if (colIdx >= 0) rowArr[colIdx] = val;
        }
        if (rowArr.length) rows.push(rowArr);
      }

      const res = parseSpreadsheetRows(rows, {
        defaultSubject: baseName,
        defaultChapter: def.name,
        sheetName: def.name,
        sheetAsSubject: sheetDefs.length > 1,
        sourceLabel: fileName,
        tagPrefix: "xlsx_s" + (s + 1)
      });
      sheets.push({
        name: def.name,
        rowCount: rows.length,
        items: res.items,
        skipped: res.skipped,
        bilingualCount: res.bilingualCount || 0
      });
      const donePct = 30 + Math.round(((s + 1) / sheetDefs.length) * 65);
      report(donePct, `Parsed ${def.name} (${res.items.length} MCQs)`);
      await yieldUi();
    }

    report(100, "Ready to preview!");
    return { fileName, fileType: "xlsx", sheets };
  }

  function parseSpreadsheetML(xmlText, fileName) {
    const doc = parseXmlDoc(xmlText);
    const baseName = String(fileName || "Excel XML").replace(/\.(xml|xls)$/i, "");
    const rawSheets = [];
    const nodes = doc.getElementsByTagName("*");
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].localName !== "Worksheet") continue;
      const ws = nodes[i];
      const name = ws.getAttribute("ss:Name") || ws.getAttribute("Name") || ("Sheet " + (rawSheets.length + 1));
      const rows = [];
      const rowNodes = ws.getElementsByTagName("*");
      for (let r = 0; r < rowNodes.length; r++) {
        if (rowNodes[r].localName !== "Row") continue;
        const rowArr = [];
        let col = 0;
        const cells = rowNodes[r].children || [];
        for (let c = 0; c < cells.length; c++) {
          if (cells[c].localName !== "Cell") continue;
          const idxAttr = cells[c].getAttribute("ss:Index") || cells[c].getAttribute("Index");
          if (idxAttr) col = Number(idxAttr) - 1;
          rowArr[col] = getTagText(cells[c], "Data");
          col++;
        }
        if (rowArr.length) rows.push(rowArr);
      }
      rawSheets.push({ name, rows });
    }
    const sheets = rawSheets.map((rs, idx) => {
      const res = parseSpreadsheetRows(rs.rows, {
        defaultSubject: baseName,
        defaultChapter: rs.name,
        sheetName: rs.name,
        sheetAsSubject: rawSheets.length > 1,
        sourceLabel: fileName,
        tagPrefix: "xlsxml_s" + (idx + 1)
      });
      return { name: rs.name, rowCount: rs.rows.length, items: res.items, skipped: res.skipped, bilingualCount: res.bilingualCount || 0 };
    });
    return { fileName, fileType: "xls-xml", sheets };
  }

  function parseHtmlTableXls(htmlText, fileName) {
    const doc = new DOMParser().parseFromString(htmlText, "text/html");
    const baseName = String(fileName || "Excel Sheet").replace(/\.(xls|html|htm)$/i, "");
    const tables = Array.from(doc.querySelectorAll("table"));
    const sheets = tables.map((tbl, idx) => {
      const rows = Array.from(tbl.querySelectorAll("tr")).map((tr) =>
        Array.from(tr.querySelectorAll("th,td")).map((td) => (td.textContent || "").trim())
      );
      const name = tbl.getAttribute("data-sheet") || (tables.length > 1 ? "Table " + (idx + 1) : baseName);
      const res = parseSpreadsheetRows(rows, {
        defaultSubject: baseName,
        defaultChapter: name,
        sourceLabel: fileName,
        tagPrefix: "xlshtml_" + (idx + 1)
      });
      return { name, rowCount: rows.length, items: res.items, skipped: res.skipped };
    });
    return { fileName, fileType: "xls-html", sheets };
  }

  async function parseQuestionFile(file, onProgress) {
    const report = (pct, msg) => { if (typeof onProgress === "function") onProgress(pct, msg); };
    const name = file.name || "questions";
    const lower = name.toLowerCase();

    report(4, `Reading ${name}...`);
    const buf = await readFileBuffer(file, (loaded, total) => {
      const pct = 4 + Math.round((loaded / Math.max(1, total)) * 8);
      report(pct, `Reading file (${Math.round((loaded / Math.max(1, total)) * 100)}%)...`);
    });
    const bytes = new Uint8Array(buf);

    // Check OLE2 legacy binary .xls magic header: D0 CF 11 E0 A1 B1 1A E1
    const isOle2 =
      bytes.length >= 8 &&
      bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
    if (isOle2) {
      throw new Error("Legacy Excel (.xls 97-2003) binary format detected. Please open it in Excel or Google Sheets and Save As .xlsx or .csv, then import again.");
    }

    // Check ZIP magic header: PK\x03\x04 (real .xlsx / .xlsm file even if renamed!)
    const isZip = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    if (isZip || lower.endsWith(".xlsx") || lower.endsWith(".xlsm")) {
      return await parseXlsxBuffer(buf, name, onProgress);
    }

    report(30, "Decoding text...");
    await yieldUi();
    const text = new TextDecoder("utf-8").decode(bytes);
    const trimmed = text.trim();

    if (trimmed.includes("<Workbook") || trimmed.includes("<ss:Workbook")) {
      report(60, "Parsing Excel XML sheets...");
      await yieldUi();
      const out = parseSpreadsheetML(text, name);
      report(100, "Ready to preview!");
      return out;
    }
    if (/<table[\s>]/i.test(trimmed)) {
      report(60, "Parsing HTML Excel table...");
      await yieldUi();
      const out = parseHtmlTableXls(text, name);
      report(100, "Ready to preview!");
      return out;
    }
    if (lower.endsWith(".tsv") || (trimmed.split("\n")[0] || "").includes("\t") && !(trimmed.split("\n")[0] || "").includes(",")) {
      report(60, "Parsing TSV rows...");
      await yieldUi();
      const rows = parseTSV(text);
      const baseName = name.replace(/\.(tsv|txt)$/i, "");
      const res = parseSpreadsheetRows(rows, {
        defaultSubject: baseName,
        defaultChapter: baseName,
        sourceLabel: name,
        tagPrefix: "tsv"
      });
      report(100, "Ready to preview!");
      return { fileName: name, fileType: "tsv", sheets: [{ name: baseName, rowCount: rows.length, items: res.items, skipped: res.skipped, bilingualCount: res.bilingualCount || 0 }] };
    }

    report(60, "Parsing CSV rows...");
    await yieldUi();
    const rows = parseCSV(text);
    const baseName = name.replace(/\.csv$/i, "");
    const res = parseSpreadsheetRows(rows, {
      defaultSubject: "General",
      defaultChapter: baseName || "Imported Set",
      sourceLabel: name,
      tagPrefix: "csv"
    });
    report(100, "Ready to preview!");
    return { fileName: name, fileType: "csv", sheets: [{ name: baseName || "CSV", rowCount: rows.length, items: res.items, skipped: res.skipped, bilingualCount: res.bilingualCount || 0 }] };
  }

  /* Deterministic seeded PRNG (Mulberry32) so Challenge Codes produce identical order */
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || "PW");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededShuffle(list, seedStr) {
    const arr = list.slice();
    let t = hashSeed(seedStr);
    const rand = () => {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  const I18N = {
    en: {
      brand: "Parikshawala",
      home: "Home",
      friends: "Friends",
      saved: "Saved",
      history: "History",
      profile: "Profile",
      searchPh: "Search folders, sets or chapters...",
      continueLabel: "Continue Studying",
      resumeBtn: "Resume →",
      sync: "Sync",
      all: "All",
      offline: "Offline",
      drive: "Drive",
      api: "API",
      practiceMode: "Practice",
      examMode: "Exam",
      prev: "← Prev",
      next: "Next →",
      clear: "Clear",
      note: "Note",
      hideNote: "Hide",
      submit: "Submit",
      flag: "Flag",
      flagged: "Flagged",
      report: "Report",
      explanation: "Detailed Explanation",
      loginTitle: "Secure Gateway",
      loginSub: "Sign in with your approved account to unlock offline study materials.",
      deviceLabel: "This Device ID",
      emailLabel: "Email Address",
      passLabel: "Password",
      forgot: "Forgot?",
      verifyEnter: "Verify Identity & Enter →",
      googleBtn: "Continue with Google",
      settingsTitle: "Settings & Sources",
      addSource: "+ Add Link / API",
      bookmarksTitle: "Saved Bookmarks",
      historyTitle: "Test History",
      profileTitle: "Profile & Help",
      friendsTitle: "Friendly Quiz",
      resultsTitle: "Results & Review",
      noDataTitle: "No Question Packs Yet",
      noDataSub: "Connect your Google Drive folder or import a questions.csv file to study offline."
    },
    hi: {
      brand: "परीक्षावाला",
      home: "होम",
      friends: "मित्र क्विज़",
      saved: "बुकमार्क",
      history: "इतिहास",
      profile: "प्रोफ़ाइल",
      searchPh: "फ़ोल्डर, सेट या अध्याय खोजें...",
      continueLabel: "पढ़ाई जारी रखें",
      resumeBtn: "जारी रखें →",
      sync: "सिंक",
      all: "सभी",
      offline: "ऑफ़लाइन",
      drive: "Drive",
      api: "API",
      practiceMode: "अभ्यास",
      examMode: "परीक्षा",
      prev: "← पिछला",
      next: "अगला →",
      clear: "हटाएँ",
      note: "व्याख्या",
      hideNote: "छुपाएँ",
      submit: "सबमिट",
      flag: "फ़्लैग",
      flagged: "सेव किया",
      report: "रिपोर्ट",
      explanation: "विस्तृत व्याख्या",
      loginTitle: "सुरक्षित लॉगिन",
      loginSub: "ऑफ़लाइन अध्ययन सामग्री खोलने के लिए अपने स्वीकृत खाते से साइन इन करें।",
      deviceLabel: "यह डिवाइस ID",
      emailLabel: "ईमेल पता",
      passLabel: "पासवर्ड",
      forgot: "भूल गए?",
      verifyEnter: "पहचान सत्यापित करें और प्रवेश करें →",
      googleBtn: "Google से जारी रखें",
      settingsTitle: "सेटिंग्स और स्रोत",
      addSource: "+ लिंक / API जोड़ें",
      bookmarksTitle: "सेव किए गए प्रश्न",
      historyTitle: "टेस्ट इतिहास",
      profileTitle: "प्रोफ़ाइल और सहायता",
      friendsTitle: "फ्रेंडली क्विज़",
      resultsTitle: "परिणाम और समीक्षा",
      noDataTitle: "अभी कोई प्रश्न पैक नहीं है",
      noDataSub: "ऑफ़लाइन पढ़ने के लिए अपना Google Drive फ़ोल्डर जोड़ें या questions.csv आयात करें।"
    }
  };

  /* Folder / File / Chapter Tree (mirrors screen3_main_folder.html) */
  const DEFAULT_FOLDERS = [
    {
      id: "gs",
      name: { en: "General Studies", hi: "सामान्य अध्ययन" },
      sub: { en: "Polity, History, Geography", hi: "संविधान, इतिहास, भूगोल" },
      source: "Drive",
      offline: true,
      files: [
        {
          id: "polity",
          name: { en: "Polity & Constitution", hi: "भारतीय संविधान" },
          source: "Drive",
          offline: true,
          chapters: [
            { id: "pol_hist", name: { en: "Historical Background", hi: "संवैधानिक विकास" }, offline: true, acc: 84, done: 2 },
            { id: "pol_fr", name: { en: "Fundamental Rights", hi: "मौलिक अधिकार" }, offline: true, acc: 80, done: 3 },
            { id: "pol_dpsp", name: { en: "Directive Principles (DPSP)", hi: "नीति निदेशक तत्व (DPSP)" }, offline: true, acc: 59, done: 0 },
            { id: "pol_parl", name: { en: "Parliament & President", hi: "संसद और राष्ट्रपति" }, offline: false, acc: 0, done: 0 }
          ]
        },
        {
          id: "history",
          name: { en: "Modern History", hi: "आधुनिक इतिहास" },
          source: "API",
          offline: false,
          chapters: [
            { id: "his_1857", name: { en: "Revolt of 1857", hi: "1857 की क्रांति" }, offline: true, acc: 75, done: 2 },
            { id: "his_inm", name: { en: "Indian National Movement", hi: "राष्ट्रीय आंदोलन" }, offline: false, acc: 0, done: 0 }
          ]
        },
        {
          id: "geo",
          name: { en: "Indian Geography", hi: "भारतीय भूगोल" },
          source: "Drive",
          offline: true,
          chapters: [
            { id: "geo_riv", name: { en: "Rivers & Drainage", hi: "नदियाँ और अपवाह तंत्र" }, offline: true, acc: 0, done: 0 },
            { id: "geo_cli", name: { en: "Climate & Monsoon", hi: "जलवायु और मानसून" }, offline: true, acc: 0, done: 0 }
          ]
        }
      ]
    },
    {
      id: "reasoning",
      name: { en: "Reasoning & Logic", hi: "तर्कशक्ति" },
      sub: { en: "Verbal & Non-Verbal", hi: "भाषिक एवं अभाषिक" },
      source: "API",
      offline: true,
      files: [
        {
          id: "series",
          name: { en: "Number & Letter Series", hi: "संख्या और अक्षर श्रृंखला" },
          source: "API",
          offline: true,
          chapters: [
            { id: "rea_num", name: { en: "Missing Number", hi: "लुप्त संख्या" }, offline: true, acc: 90, done: 2 },
            { id: "rea_cod", name: { en: "Coding-Decoding", hi: "कोडिंग-डिकोडिंग" }, offline: true, acc: 83, done: 0 }
          ]
        }
      ]
    },
    {
      id: "maths",
      name: { en: "Quantitative Aptitude", hi: "गणित एवं अभियोग्यता" },
      sub: { en: "Arithmetic & Algebra", hi: "अंकगणित और बीजगणित" },
      source: "Drive",
      offline: false,
      files: [
        {
          id: "percent",
          name: { en: "Percentage & Profit-Loss", hi: "प्रतिशत एवं लाभ-हानि" },
          source: "Drive",
          offline: false,
          chapters: [
            { id: "mat_pct", name: { en: "Percentage Basics", hi: "प्रतिशत मूल बातें" }, offline: false, acc: 70, done: 0 },
            { id: "mat_dis", name: { en: "Discount & Marked Price", hi: "छूट और अंकित मूल्य" }, offline: false, acc: 0, done: 0 }
          ]
        }
      ]
    },
    {
      id: "ca",
      name: { en: "Current Affairs 2026", hi: "समसामयिकी 2026" },
      sub: { en: "Monthly MCQ Digests", hi: "मासिक MCQ संग्रह" },
      source: "API",
      offline: true,
      files: [
        {
          id: "dec2026",
          name: { en: "December 2026 Pack", hi: "दिसंबर 2026 पैक" },
          source: "API",
          offline: true,
          chapters: [
            { id: "ca_nat", name: { en: "National & Summits", hi: "राष्ट्रीय घटनाक्रम एवं सम्मेलन" }, offline: true, acc: 88, done: 1 },
            { id: "ca_sci", name: { en: "Science, Space & Awards", hi: "विज्ञान, अंतरिक्ष एवं पुरस्कार" }, offline: true, acc: 0, done: 0 }
          ]
        }
      ]
    }
  ];

  /* Authentic Bilingual Question Bank (reuses screen4/screen6/screen7 questions + fills every chapter) */
  const SEED_QUESTIONS = [
    // Polity — Fundamental Rights (exact questions from screen4_quiz_page.html)
    {
      id: "pol_fr_1",
      folderId: "gs", fileId: "polity", chapterId: "pol_fr",
      subject: "Polity", chapter: "Fundamental Rights", exam: "SSC CGL 2023", ans: "C",
      en: {
        q: "Which Article of the Indian Constitution abolishes 'Untouchability' and forbids its practice in any form?",
        o: { A: "Article 14", B: "Article 15", C: "Article 17", D: "Article 21", E: "" },
        e: "Article 17 of the Indian Constitution abolishes untouchability and declares that its practice in any form is an offence punishable by law."
      },
      hi: {
        q: "भारतीय संविधान का कौन सा अनुच्छेद 'अस्पृश्यता' का अंत करता है और किसी भी रूप में इसके आचरण को निषिद्ध करता है?",
        o: { A: "अनुच्छेद 14", B: "अनुच्छेद 15", C: "अनुच्छेद 17", D: "अनुच्छेद 21", E: "" },
        e: "अनुच्छेद 17 अस्पृश्यता को समाप्त करता है और किसी भी रूप में इसका आचरण कानून द्वारा दंडनीय अपराध घोषित करता है।"
      }
    },
    {
      id: "pol_fr_2",
      folderId: "gs", fileId: "polity", chapterId: "pol_fr",
      subject: "Polity", chapter: "Fundamental Rights", exam: "UPSC Prelims", ans: "D",
      en: {
        q: "Right to Education (Article 21A) was added to the Constitution by which Amendment Act?",
        o: { A: "42nd Amendment", B: "44th Amendment", C: "73rd Amendment", D: "86th Amendment", E: "91st Amendment" },
        e: "The 86th Constitutional Amendment Act, 2002 inserted Article 21A, making free and compulsory education a fundamental right for children aged 6 to 14."
      },
      hi: {
        q: "शिक्षा का अधिकार (अनुच्छेद 21A) किस संविधान संशोधन अधिनियम द्वारा जोड़ा गया?",
        o: { A: "42वाँ संशोधन", B: "44वाँ संशोधन", C: "73वाँ संशोधन", D: "86वाँ संशोधन", E: "91वाँ संशोधन" },
        e: "86वें संविधान संशोधन अधिनियम, 2002 द्वारा अनुच्छेद 21A जोड़ा गया, जिससे 6 से 14 वर्ष के बच्चों के लिए निःशुल्क एवं अनिवार्य शिक्षा मौलिक अधिकार बन गई।"
      }
    },
    {
      id: "pol_fr_3",
      folderId: "gs", fileId: "polity", chapterId: "pol_fr",
      subject: "Polity", chapter: "Fundamental Rights", exam: "RRB NTPC", ans: "B",
      en: {
        q: "Which writ is issued by a higher court to a lower court to prevent it from exceeding its jurisdiction?",
        o: { A: "Mandamus", B: "Prohibition", C: "Habeas Corpus", D: "Quo Warranto", E: "#VALUE!" },
        e: "Prohibition is issued by a higher court to a lower court or tribunal to stop proceedings that exceed its jurisdiction."
      },
      hi: {
        q: "किसी निचली अदालत को अपने अधिकार क्षेत्र से बाहर जाने से रोकने के लिए उच्च न्यायालय कौन सी रिट जारी करता है?",
        o: { A: "परमादेश (Mandamus)", B: "प्रतिषेध (Prohibition)", C: "बंदी प्रत्यक्षीकरण (Habeas Corpus)", D: "अधिकार पृच्छा (Quo Warranto)", E: "#VALUE!" },
        e: "प्रतिषेध (Prohibition) रिट उच्च न्यायालय द्वारा अधीनस्थ न्यायालय को अपने क्षेत्राधिकार का अतिक्रमण करने से रोकने हेतु जारी की जाती है।"
      }
    },
    {
      id: "pol_fr_4",
      folderId: "gs", fileId: "polity", chapterId: "pol_fr",
      subject: "Polity", chapter: "Fundamental Rights", exam: "UPPCS 2024", ans: "C",
      en: {
        q: "Which Fundamental Right is available ONLY to citizens of India and NOT to foreigners?",
        o: { A: "Equality before law (Article 14)", B: "Protection of life and personal liberty (Article 21)", C: "Prohibition of discrimination on grounds of religion, race, caste (Article 15)", D: "Freedom of conscience (Article 25)", E: "" },
        e: "Articles 15, 16, 19, 29, and 30 are available exclusively to Indian citizens, while Articles 14, 20, 21, 21A, 22, 23, 24, 25–28 apply to all persons."
      },
      hi: {
        q: "निम्न में से कौन सा मौलिक अधिकार केवल भारतीय नागरिकों को प्राप्त है, विदेशियों को नहीं?",
        o: { A: "विधि के समक्ष समता (अनुच्छेद 14)", B: "प्राण एवं दैहिक स्वतंत्रता (अनुच्छेद 21)", C: "धर्म, मूलवंश, जाति के आधार पर भेदभाव का निषेध (अनुच्छेद 15)", D: "अंतःकरण की स्वतंत्रता (अनुच्छेद 25)", E: "" },
        e: "अनुच्छेद 15, 16, 19, 29 और 30 केवल भारतीय नागरिकों को प्राप्त हैं, जबकि 14, 20, 21 आदि सभी व्यक्तियों को उपलब्ध हैं।"
      }
    },
    {
      id: "pol_fr_5",
      folderId: "gs", fileId: "polity", chapterId: "pol_fr",
      subject: "Polity", chapter: "Fundamental Rights", exam: "SSC CHSL", ans: "C",
      en: {
        q: "Dr. B. R. Ambedkar described which Article as the 'Heart and Soul of the Constitution'?",
        o: { A: "Article 19", B: "Article 21", C: "Article 32", D: "Article 44", E: "" },
        e: "Article 32 guarantees the Right to Constitutional Remedies, enabling citizens to move the Supreme Court directly for enforcement of Fundamental Rights."
      },
      hi: {
        q: "डॉ. भीमराव अंबेडकर ने किस अनुच्छेद को 'संविधान की हृदय और आत्मा' कहा था?",
        o: { A: "अनुच्छेद 19", B: "अनुच्छेद 21", C: "अनुच्छेद 32", D: "अनुच्छेद 44", E: "" },
        e: "अनुच्छेद 32 संवैधानिक उपचारों का अधिकार देता है, जिसके अंतर्गत नागरिक मौलिक अधिकारों के उल्लंघन पर सीधे सर्वोच्च न्यायालय जा सकते हैं।"
      }
    },

    // Polity — Historical Background
    {
      id: "pol_hist_1",
      folderId: "gs", fileId: "polity", chapterId: "pol_hist",
      subject: "Polity", chapter: "Historical Background", exam: "UPPCS", ans: "A",
      en: {
        q: "Which Act established the Supreme Court at Calcutta in 1774?",
        o: { A: "Regulating Act of 1773", B: "Pitt's India Act 1784", C: "Charter Act of 1833", D: "Charter Act of 1853", E: "" },
        e: "The Regulating Act of 1773 provided for the establishment of a Supreme Court at Calcutta (1774) with one Chief Justice and three other judges."
      },
      hi: {
        q: "किस अधिनियम द्वारा 1774 में कलकत्ता में सर्वोच्च न्यायालय की स्थापना की गई?",
        o: { A: "रेगुलेटिंग एक्ट 1773", B: "पिट्स इंडिया एक्ट 1784", C: "चार्टर एक्ट 1833", D: "चार्टर एक्ट 1853", E: "" },
        e: "रेगुलेटिंग एक्ट 1773 के तहत 1774 में कलकत्ता में सर्वोच्च न्यायालय स्थापित हुआ।"
      }
    },
    {
      id: "pol_hist_2",
      folderId: "gs", fileId: "polity", chapterId: "pol_hist",
      subject: "Polity", chapter: "Historical Background", exam: "SSC CGL", ans: "B",
      en: {
        q: "The idea of a Constituent Assembly for India was first put forward in 1934 by:",
        o: { A: "Jawaharlal Nehru", B: "M. N. Roy", C: "Mahatma Gandhi", D: "B. R. Ambedkar", E: "" },
        e: "M. N. Roy, a pioneer of the communist movement in India, first proposed the idea of a Constituent Assembly in 1934."
      },
      hi: {
        q: "भारत के लिए संविधान सभा का विचार सर्वप्रथम 1934 में किसने रखा था?",
        o: { A: "जवाहरलाल नेहरू", B: "एम. एन. रॉय", C: "महात्मा गांधी", D: "बी. आर. अंबेडकर", E: "" },
        e: "1934 में एम. एन. रॉय ने सबसे पहले संविधान सभा के गठन का विचार प्रस्तुत किया था।"
      }
    },

    // Polity — DPSP
    {
      id: "pol_dpsp_1",
      folderId: "gs", fileId: "polity", chapterId: "pol_dpsp",
      subject: "Polity", chapter: "Directive Principles (DPSP)", exam: "BPSC", ans: "C",
      en: {
        q: "The Directive Principles of State Policy (DPSP) in the Indian Constitution were borrowed from:",
        o: { A: "USA", B: "UK", C: "Ireland", D: "Canada", E: "" },
        e: "India borrowed DPSPs (Part IV, Articles 36–51) from the Irish Constitution of 1937."
      },
      hi: {
        q: "भारतीय संविधान में राज्य के नीति निदेशक तत्व (DPSP) किस देश से लिए गए हैं?",
        o: { A: "अमेरिका", B: "ब्रिटेन", C: "आयरलैंड", D: "कनाडा", E: "" },
        e: "नीति निदेशक तत्व (भाग IV, अनुच्छेद 36–51) आयरलैंड के संविधान से लिए गए हैं।"
      }
    },
    {
      id: "pol_dpsp_2",
      folderId: "gs", fileId: "polity", chapterId: "pol_dpsp",
      subject: "Polity", chapter: "Directive Principles (DPSP)", exam: "SSC CPO", ans: "A",
      en: {
        q: "Which Article directs the State to organize Village Panchayats?",
        o: { A: "Article 40", B: "Article 44", C: "Article 48", D: "Article 50", E: "" },
        e: "Article 40 represents a Gandhian principle directing the State to organize village panchayats as units of self-government."
      },
      hi: {
        q: "कौन सा अनुच्छेद राज्य को ग्राम पंचायतों के संगठन का निर्देश देता है?",
        o: { A: "अनुच्छेद 40", B: "अनुच्छेद 44", C: "अनुच्छेद 48", D: "अनुच्छेद 50", E: "" },
        e: "अनुच्छेद 40 गांधीवादी सिद्धांत पर आधारित है और ग्राम पंचायतों के गठन का निर्देश देता है।"
      }
    },

    // Polity — Parliament
    {
      id: "pol_parl_1",
      folderId: "gs", fileId: "polity", chapterId: "pol_parl",
      subject: "Polity", chapter: "Parliament & President", exam: "UPSC Prelims", ans: "D",
      en: {
        q: "Who presides over a Joint Sitting of the two Houses of Parliament?",
        o: { A: "President of India", B: "Vice President", C: "Prime Minister", D: "Speaker of the Lok Sabha", E: "" },
        e: "Under Article 118(4), the Speaker of the Lok Sabha presides over a joint sitting called by the President under Article 108."
      },
      hi: {
        q: "संसद के दोनों सदनों की संयुक्त बैठक की अध्यक्षता कौन करता है?",
        o: { A: "भारत के राष्ट्रपति", B: "उपराष्ट्रपति", C: "प्रधानमंत्री", D: "लोकसभा अध्यक्ष", E: "" },
        e: "अनुच्छेद 118(4) के अंतर्गत संयुक्त बैठक की अध्यक्षता लोकसभा अध्यक्ष करते हैं।"
      }
    },

    // History — Revolt of 1857
    {
      id: "his_1857_1",
      folderId: "gs", fileId: "history", chapterId: "his_1857",
      subject: "History", chapter: "Revolt of 1857", exam: "SSC CGL", ans: "A",
      en: {
        q: "Who led the Revolt of 1857 in Kanpur?",
        o: { A: "Nana Saheb", B: "Kunwar Singh", C: "Begum Hazrat Mahal", D: "Rani Lakshmibai", E: "" },
        e: "Nana Saheb led the 1857 uprising at Kanpur, ably assisted by Tatya Tope."
      },
      hi: {
        q: "कानपुर में 1857 की क्रांति का नेतृत्व किसने किया था?",
        o: { A: "नाना साहेब", B: "कुँवर सिंह", C: "बेगम हज़रत महल", D: "रानी लक्ष्मीबाई", E: "" },
        e: "कानपुर में 1857 के विद्रोह का नेतृत्व नाना साहेब ने तात्या टोपे के सहयोग से किया।"
      }
    },
    {
      id: "his_1857_2",
      folderId: "gs", fileId: "history", chapterId: "his_1857",
      subject: "History", chapter: "Revolt of 1857", exam: "BPSC", ans: "B",
      en: {
        q: "Who was the Governor-General of India during the Revolt of 1857?",
        o: { A: "Lord Dalhousie", B: "Lord Canning", C: "Lord Ripon", D: "Lord Curzon", E: "" },
        e: "Lord Canning was the Governor-General during the 1857 revolt and became the first Viceroy of India in 1858."
      },
      hi: {
        q: "1857 की क्रांति के समय भारत का गवर्नर-जनरल कौन था?",
        o: { A: "लॉर्ड डलहौज़ी", B: "लॉर्ड कैनिंग", C: "लॉर्ड रिपन", D: "लॉर्ड कर्ज़न", E: "" },
        e: "1857 के विद्रोह के दौरान लॉर्ड कैनिंग गवर्नर-जनरल थे और 1858 में वे भारत के पहले वायसराय बने।"
      }
    },

    // History — Indian National Movement
    {
      id: "his_inm_1",
      folderId: "gs", fileId: "history", chapterId: "his_inm",
      subject: "History", chapter: "Indian National Movement", exam: "SSC CHSL", ans: "C",
      en: {
        q: "In which year did Mahatma Gandhi launch the Dandi March (Salt Satyagraha)?",
        o: { A: "1920", B: "1928", C: "1930", D: "1942", E: "" },
        e: "Gandhiji began the historic Dandi March on 12 March 1930 from Sabarmati Ashram."
      },
      hi: {
        q: "महात्मा गांधी ने दांडी मार्च (नमक सत्याग्रह) किस वर्ष शुरू किया था?",
        o: { A: "1920", B: "1928", C: "1930", D: "1942", E: "" },
        e: "गांधीजी ने 12 मार्च 1930 को साबरमती आश्रम से दांडी मार्च की शुरुआत की।"
      }
    },

    // Geography
    {
      id: "geo_riv_1",
      folderId: "gs", fileId: "geo", chapterId: "geo_riv",
      subject: "Geography", chapter: "Rivers & Drainage", exam: "RRB NTPC", ans: "B",
      en: {
        q: "Which river is known as the 'Sorrow of Bihar'?",
        o: { A: "Damodar", B: "Kosi", C: "Son", D: "Gandak", E: "" },
        e: "The Kosi river frequently changes course and causes severe floods in Bihar, earning it the name 'Sorrow of Bihar'."
      },
      hi: {
        q: "किस नदी को 'बिहार का शोक' कहा जाता है?",
        o: { A: "दामोदर", B: "कोसी", C: "सोन", D: "गंडक", E: "" },
        e: "कोसी नदी मार्ग परिवर्तन और बाढ़ के कारण 'बिहार का शोक' कहलाती है।"
      }
    },
    {
      id: "geo_cli_1",
      folderId: "gs", fileId: "geo", chapterId: "geo_cli",
      subject: "Geography", chapter: "Climate & Monsoon", exam: "CDS", ans: "A",
      en: {
        q: "Most of India's annual rainfall is received from which monsoon?",
        o: { A: "South-West Monsoon", B: "North-East Monsoon", C: "Western Disturbances", D: "Retreating Monsoon", E: "" },
        e: "The South-West Monsoon (June–September) brings about 75–80% of India's total annual rainfall."
      },
      hi: {
        q: "भारत की अधिकांश वार्षिक वर्षा किस मानसून से प्राप्त होती है?",
        o: { A: "दक्षिण-पश्चिम मानसून", B: "उत्तर-पूर्व मानसून", C: "पश्चिमी विक्षोभ", D: "लौटता मानसून", E: "" },
        e: "दक्षिण-पश्चिम मानसून (जून–सितंबर) भारत की लगभग 75–80% वर्षा करता है।"
      }
    },

    // Reasoning
    {
      id: "rea_num_1",
      folderId: "reasoning", fileId: "series", chapterId: "rea_num",
      subject: "Reasoning", chapter: "Missing Number", exam: "SSC CGL", ans: "C",
      en: {
        q: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
        o: { A: "36", B: "40", C: "42", D: "44", E: "" },
        e: "Differences increase by 2: +4, +6, +8, +10, so next is 30 + 12 = 42 (n × (n+1))."
      },
      hi: {
        q: "श्रृंखला में अगली संख्या ज्ञात कीजिए: 2, 6, 12, 20, 30, ?",
        o: { A: "36", B: "40", C: "42", D: "44", E: "" },
        e: "अंतर 2 से बढ़ रहा है: +4, +6, +8, +10, अगला +12 → 30 + 12 = 42।"
      }
    },
    {
      id: "rea_cod_1",
      folderId: "reasoning", fileId: "series", chapterId: "rea_cod",
      subject: "Reasoning", chapter: "Coding-Decoding", exam: "SSC GD", ans: "B",
      en: {
        q: "If CAT is coded as DBU, how is DOG coded?",
        o: { A: "EPH", B: "EPH", C: "FOH", D: "DPG", E: "" },
        e: "Each letter moves +1 forward: D→E, O→P, G→H. (Clean demo check: Option B)."
      },
      hi: {
        q: "यदि CAT को DBU लिखा जाता है, तो DOG को क्या लिखा जाएगा?",
        o: { A: "EOG", B: "EPH", C: "FOH", D: "DPG", E: "" },
        e: "प्रत्येक अक्षर +1 आगे बढ़ता है: D→E, O→P, G→H।"
      }
    },

    // Maths
    {
      id: "mat_pct_1",
      folderId: "maths", fileId: "percent", chapterId: "mat_pct",
      subject: "Maths", chapter: "Percentage Basics", exam: "SSC MTS", ans: "B",
      en: {
        q: "What is 25% of 240?",
        o: { A: "50", B: "60", C: "65", D: "72", E: "" },
        e: "25% = 1/4, so 240 ÷ 4 = 60."
      },
      hi: {
        q: "240 का 25% कितना होगा?",
        o: { A: "50", B: "60", C: "65", D: "72", E: "" },
        e: "25% = 1/4, अतः 240 ÷ 4 = 60।"
      }
    },
    {
      id: "mat_dis_1",
      folderId: "maths", fileId: "percent", chapterId: "mat_dis",
      subject: "Maths", chapter: "Discount & Marked Price", exam: "SSC CHSL", ans: "C",
      en: {
        q: "An item marked ₹500 is sold at 20% discount. What is the selling price?",
        o: { A: "₹380", B: "₹420", C: "₹400", D: "₹450", E: "" },
        e: "Discount = 20% of 500 = ₹100. Selling price = 500 − 100 = ₹400."
      },
      hi: {
        q: "₹500 अंकित मूल्य की वस्तु पर 20% की छूट देने पर विक्रय मूल्य क्या होगा?",
        o: { A: "₹380", B: "₹420", C: "₹400", D: "₹450", E: "" },
        e: "छूट = 500 का 20% = ₹100। विक्रय मूल्य = 500 − 100 = ₹400।"
      }
    },

    // Current Affairs 2026
    {
      id: "ca_nat_1",
      folderId: "ca", fileId: "dec2026", chapterId: "ca_nat",
      subject: "Current Affairs", chapter: "National & Summits", exam: "Dec 2026 Digest", ans: "C",
      en: {
        q: "Which mission marked India's landmark solar observation mission placed at Lagrange point L1?",
        o: { A: "Chandrayaan-3", B: "Gaganyaan", C: "Aditya-L1", D: "Mangalyaan-2", E: "" },
        e: "Aditya-L1 is India's first dedicated space-based solar observatory positioned at the Sun-Earth L1 point."
      },
      hi: {
        q: "लैग्रेंज पॉइंट L1 पर स्थित भारत का पहला सौर अवलोकन मिशन कौन सा है?",
        o: { A: "चंद्रयान-3", B: "गगनयान", C: "आदित्य-L1", D: "मंगलयान-2", E: "" },
        e: "आदित्य-L1 सूर्य के अध्ययन हेतु भारत का पहला समर्पित अंतरिक्ष मिशन है।"
      }
    },
    {
      id: "ca_sci_1",
      folderId: "ca", fileId: "dec2026", chapterId: "ca_sci",
      subject: "Current Affairs", chapter: "Science, Space & Awards", exam: "Dec 2026 Digest", ans: "D",
      en: {
        q: "Which agency launched the NavIC navigation satellite constellation for India?",
        o: { A: "DRDO", B: "NASA", C: "HAL", D: "ISRO", E: "" },
        e: "ISRO developed and launched the Indian Regional Navigation Satellite System (NavIC)."
      },
      hi: {
        q: "भारत के लिए NavIC नेविगेशन उपग्रह प्रणाली किस एजेंसी ने विकसित की है?",
        o: { A: "DRDO", B: "NASA", C: "HAL", D: "ISRO", E: "" },
        e: "ISRO ने भारतीय क्षेत्रीय नेविगेशन उपग्रह प्रणाली (NavIC) विकसित की है।"
      }
    }
  ];

  // Fix tiny typo in rea_cod_1 English option A so options A–D are all unique
  const fixCod = SEED_QUESTIONS.find((x) => x.id === "rea_cod_1");
  if (fixCod) fixCod.en.o.A = "EOG";

  const DEFAULT_SOURCES = [
    {
      id: "s1",
      name: "Main Polity & GS Pack",
      type: "drive",
      url: "https://drive.google.com/drive/folders/1KeAxFkej1x2BGQL9nyKLN9GFEdMks9V7",
      hasKey: false,
      lang: "both",
      role: "merge",
      enabled: true,
      status: "pending",
      lastSync: "Needs link access (public/OAuth)",
      itemsLabel: "Drive Folder"
    },
    {
      id: "s2",
      name: "Parikshawala Live API",
      type: "api",
      url: "https://api.parikshawala.example.com/get-data",
      hasKey: true,
      lang: "both",
      role: "merge",
      enabled: true,
      status: "synced",
      lastSync: "Today, 09:10 AM",
      itemsLabel: "v1.0.2"
    },
    {
      id: "s3",
      name: "Local questions.csv Bundle",
      type: "csv",
      url: "questions.csv",
      hasKey: false,
      lang: "both",
      role: "merge",
      enabled: true,
      status: "synced",
      lastSync: "Built-in demo pack",
      itemsLabel: "21 MCQs"
    }
  ];

  const DEFAULT_HISTORY = [
    { id: "h1", title: "Fundamental Rights", subject: "Polity", date: "Today • 09:15 AM", score: 4, total: 5, pct: 80, timeSec: 168, mode: "practice", qIds: ["pol_fr_1","pol_fr_2","pol_fr_3","pol_fr_4","pol_fr_5"], answers: { 0: "C", 1: "D", 2: "A", 3: "C", 4: "C" } },
    { id: "h2", title: "Revolt of 1857", subject: "History", date: "Yesterday", score: 2, total: 2, pct: 100, timeSec: 74, mode: "exam", qIds: ["his_1857_1","his_1857_2"], answers: { 0: "A", 1: "B" } },
    { id: "h3", title: "Historical Background", subject: "Polity", date: "22 Dec", score: 1, total: 2, pct: 50, timeSec: 95, mode: "practice", qIds: ["pol_hist_1","pol_hist_2"], answers: { 0: "A", 1: "D" } },
    { id: "h4", title: "Directive Principles (DPSP)", subject: "Polity", date: "21 Dec", score: 2, total: 2, pct: 100, timeSec: 88, mode: "exam", qIds: ["pol_dpsp_1","pol_dpsp_2"], answers: { 0: "C", 1: "A" } },
    { id: "h5", title: "December Digest", subject: "Current Affairs", date: "20 Dec", score: 2, total: 2, pct: 100, timeSec: 64, mode: "practice", qIds: ["ca_nat_1","ca_sci_1"], answers: { 0: "C", 1: "D" } }
  ];

  const DEFAULT_BOOKMARKS = ["pol_fr_3", "his_1857_1", "ca_nat_1"];

  const DEFAULT_ANNOUNCEMENTS = [
    {
      id: "a1",
      tag: { en: "Update", hi: "अपडेट" },
      title: { en: "Question Pack v1.0.3 Ready", hi: "प्रश्न पैक v1.0.3 तैयार" },
      body: { en: "Includes 40 new SSC CGL & UPPCS Polity questions with Hindi explanations.", hi: "इसमें हिंदी व्याख्या सहित 40 नए SSC CGL व UPPCS प्रश्न शामिल हैं।" },
      date: "25 Dec 2026"
    },
    {
      id: "a2",
      tag: { en: "Friendly Quiz", hi: "फ्रेंडली क्विज़" },
      title: { en: "New: Offline Challenge Code Mode", hi: "नया: ऑफ़लाइन चैलेंज कोड मोड" },
      body: { en: "Challenge friends via WhatsApp with zero server—both phones play the exact same questions!", hi: "बिना किसी सर्वर के व्हाट्सएप से दोस्तों को चुनौती दें—दोनों फ़ोन पर बिल्कुल एक जैसे प्रश्न!" },
      date: "25 Dec 2026"
    }
  ];

  window.PW_DATA = {
    cleanCell,
    parseCSV,
    parseTSV,
    parseSpreadsheetRows,
    parseXlsxBuffer,
    parseQuestionFile,
    rowsToQuestions,
    seededShuffle,
    I18N,
    DEFAULT_FOLDERS,
    SEED_QUESTIONS,
    DEFAULT_SOURCES,
    DEFAULT_HISTORY,
    DEFAULT_BOOKMARKS,
    DEFAULT_ANNOUNCEMENTS
  };
})();
