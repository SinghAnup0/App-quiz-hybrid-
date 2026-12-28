/* Parikshawala — Direct Mobile-to-Mobile P2P Quiz Engine (Zero Firebase, Zero Cloud, Zero Server)
 * Uses native WebRTC RTCPeerConnection + RTCDataChannel and built-in deflate-raw compression
 * for compact invite/reply (PWO1/PWA1) and self-contained offline challenge (PW2) codes.
 */
(function () {
  "use strict";

  const hasDeflate = typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";
  const PUBLIC_STUN_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" }
  ];

  function bytesToB64Url(bytes) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function b64UrlToBytes(str) {
    const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function streamTransform(bytes, stream) {
    const writer = stream.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const res = new Response(stream.readable);
    return new Uint8Array(await res.arrayBuffer());
  }

  /** Compress any JSON-serializable object into a compact prefixed string (`PREFIXz.b64url`). */
  async function encodePacket(prefix, obj) {
    const jsonBytes = new TextEncoder().encode(JSON.stringify(obj));
    if (hasDeflate) {
      try {
        const zipped = await streamTransform(jsonBytes, new CompressionStream("deflate-raw"));
        return `${prefix}z.${bytesToB64Url(zipped)}`;
      } catch (_) {}
    }
    return `${prefix}r.${bytesToB64Url(jsonBytes)}`;
  }

  /** Decode a compact packet string back into `{ prefix, data }`. */
  async function decodePacket(raw) {
    const clean = String(raw || "").trim().replace(/\s+/g, "");
    const dot = clean.indexOf(".");
    if (dot < 2) return null;
    const tag = clean.slice(0, dot);
    const body = clean.slice(dot + 1);
    const mode = tag.slice(-1);
    const prefix = tag.slice(0, -1);
    try {
      const rawBytes = b64UrlToBytes(body);
      const outBytes = (mode === "z" && hasDeflate)
        ? await streamTransform(rawBytes, new DecompressionStream("deflate-raw"))
        : rawBytes;
      const text = new TextDecoder("utf-8").decode(outBytes);
      return { prefix, data: JSON.parse(text) };
    } catch (_) {
      return null;
    }
  }

  /** Strip unused fields from a question object so P2P, Firebase, and PW2 packets stay tiny. */
  function compactQuestion(q) {
    if (!q || !q.en) return null;
    const packLang = (l) => {
      if (!l) return null;
      const o = {};
      ["A", "B", "C", "D", "E"].forEach((k) => { if (l.o && l.o[k]) o[k] = String(l.o[k]); });
      const out = { q: String(l.q || ""), o };
      if (l.e) out.e = String(l.e);
      return out;
    };
    const en = packLang(q.en);
    const hi = packLang(q.hi);
    const item = {
      i: String(q.id || ("q_" + Math.random().toString(36).slice(2, 8))),
      s: String(q.subject || "General"),
      c: String(q.chapter || "Quiz"),
      a: String(q.ans || "A"),
      en
    };
    if (q.exam) item.x = String(q.exam);
    if (hi && (hi.q !== en.q || hi.e !== en.e)) item.hi = hi;
    return item;
  }

  function expandQuestion(c) {
    if (!c || !c.en) return null;
    const enObj = { q: c.en.q || "", o: c.en.o || {}, e: c.en.e || "" };
    const hiObj = c.hi ? { q: c.hi.q || enObj.q, o: c.hi.o || enObj.o, e: c.hi.e || enObj.e } : enObj;
    return {
      id: c.i || ("p2p_" + Math.random().toString(36).slice(2, 8)),
      folderId: "p2p",
      fileId: "p2p",
      subject: c.s || "General",
      chapter: c.c || "Quiz",
      exam: c.x || "Friendly Quiz",
      en: enObj,
      hi: hiObj,
      ans: c.a || "A"
    };
  }

  function isSupported() {
    return typeof RTCPeerConnection !== "undefined";
  }

  function summarizeCandidate(candStr) {
    const s = String(candStr || "");
    const typeMatch = s.match(/\btyp\s+(\w+)/i);
    const typ = typeMatch ? typeMatch[1] : "unknown";
    const isMdns = /\.local\b/i.test(s);
    const protoMatch = s.match(/candidate:\S+\s+\d+\s+(udp|tcp)/i);
    const proto = protoMatch ? protoMatch[1].toUpperCase() : "?";
    return `${proto}/${typ}${isMdns ? "(mDNS)" : ""}`;
  }

  function waitForIceComplete(pc, maxMs, onProgress, onTrace) {
    const t0 = Date.now();
    if (pc.iceGatheringState === "complete") {
      if (onTrace) onTrace(`ICE already complete (0ms)`);
      return Promise.resolve({ count: 0, types: [] });
    }
    return new Promise((resolve) => {
      let done = false;
      let count = 0;
      const types = [];
      let settleTimer = null;

      const finish = (reason) => {
        if (done) return;
        done = true;
        pc.removeEventListener("icegatheringstatechange", onState);
        pc.removeEventListener("icecandidate", onCand);
        pc.removeEventListener("icecandidateerror", onErr);
        clearTimeout(maxTimer);
        if (settleTimer) clearTimeout(settleTimer);
        if (onTrace) onTrace(`ICE done (${reason}) in ${Date.now() - t0}ms — ${count} candidate(s) [${types.join(", ") || "none"}]`);
        resolve({ count, types });
      };

      const onState = () => {
        if (onTrace) onTrace(`iceGatheringState → ${pc.iceGatheringState} (+${Date.now() - t0}ms)`);
        if (pc.iceGatheringState === "complete") finish("complete");
      };

      const onCand = (ev) => {
        if (ev.candidate) {
          count++;
          const info = summarizeCandidate(ev.candidate.candidate);
          types.push(info);
          if (onTrace) onTrace(`ICE #${count}: ${info} (+${Date.now() - t0}ms)`);
          if (typeof onProgress === "function") onProgress(count);
          // Smart settle: don't block 3s if we already collected candidates — settle 800ms after last candidate
          if (settleTimer) clearTimeout(settleTimer);
          settleTimer = setTimeout(() => finish("settled"), 850);
        } else {
          finish("null-candidate");
        }
      };

      const onErr = (ev) => {
        if (onTrace) onTrace(`ICE error ${ev.errorCode || ""}: ${ev.errorText || ev.url || "unknown"}`);
      };

      pc.addEventListener("icegatheringstatechange", onState);
      pc.addEventListener("icecandidate", onCand);
      pc.addEventListener("icecandidateerror", onErr);
      const maxTimer = setTimeout(() => finish("timeout"), maxMs || 3200);
    });
  }

  /* ---- Active P2P Session State (Host star topology or single Friend client) ---- */
  let _role = ""; // "host" | "guest" | ""
  let _peers = new Map(); // slotId -> { pc, dc, state, peerName, peerId, useStun, connectTimer }
  let _handlers = { onMessage: null, onStatus: null, onTrace: null };
  let _slotSeq = 0;

  function setHandlers(h) {
    _handlers = Object.assign({ onMessage: null, onStatus: null, onTrace: null }, h || {});
  }

  function trace(slotId, msg) {
    if (typeof _handlers.onTrace === "function") {
      _handlers.onTrace(slotId, msg);
    }
  }

  function emitStatus(slotId, state, info) {
    if (typeof _handlers.onStatus === "function") {
      _handlers.onStatus(slotId, state, info || {});
    }
  }

  function clearConnectTimer(peerObj) {
    if (peerObj && peerObj.connectTimer) {
      clearTimeout(peerObj.connectTimer);
      peerObj.connectTimer = null;
    }
  }

  function wireChannel(slotId, dc, peerObj) {
    peerObj.dc = dc;
    dc.onopen = () => {
      if (peerObj.state === "connected") return;
      clearConnectTimer(peerObj);
      peerObj.state = "connected";
      trace(slotId, `DataChannel "${dc.label}" OPEN ✓`);
      emitStatus(slotId, "connected", { peerName: peerObj.peerName, peerId: peerObj.peerId });
    };
    dc.onclose = () => {
      if (peerObj.disposed || peerObj.state === "closed") return;
      clearConnectTimer(peerObj);
      peerObj.state = "closed";
      trace(slotId, `DataChannel closed`);
      emitStatus(slotId, "closed", { peerName: peerObj.peerName, peerId: peerObj.peerId });
    };
    dc.onerror = (ev) => {
      if (peerObj.disposed) return;
      peerObj.state = "error";
      trace(slotId, `DataChannel error: ${(ev && ev.message) || "unknown"}`);
      emitStatus(slotId, "error", { peerName: peerObj.peerName, peerId: peerObj.peerId });
    };
    dc.onmessage = (ev) => {
      if (peerObj.disposed) return;
      try {
        const msg = JSON.parse(String(ev.data || "{}"));
        if (msg && msg.type === "hello" && msg.player) {
          peerObj.peerName = msg.player.name || peerObj.peerName;
          peerObj.peerId = msg.player.id || peerObj.peerId;
        }
        trace(slotId, `RX {type:"${msg.type}"}`);
        if (typeof _handlers.onMessage === "function") {
          _handlers.onMessage(slotId, msg);
        }
      } catch (_) {}
    };
  }

  function createPeer(slotId, useStun) {
    const iceServers = useStun ? PUBLIC_STUN_SERVERS : [];
    trace(slotId, `RTCPeerConnection created (${useStun ? "STUN enabled for different networks" : "iceServers: [] local Wi-Fi/hotspot"})`);
    const pc = new RTCPeerConnection({ iceServers });
    const peerObj = { pc, dc: null, state: "new", peerName: "", peerId: "", useStun: !!useStun, connectTimer: null, disposed: false };
    _peers.set(slotId, peerObj);

    pc.oniceconnectionstatechange = () => {
      if (peerObj.disposed) return;
      trace(slotId, `iceConnectionState → ${pc.iceConnectionState}`);
      if (pc.iceConnectionState === "failed") {
        clearConnectTimer(peerObj);
        peerObj.state = "failed";
        emitStatus(slotId, "failed", {
          peerName: peerObj.peerName,
          peerId: peerObj.peerId,
          reason: useStun
            ? "NAT/firewall blocked direct link — try same Wi-Fi/hotspot or Firebase Live."
            : "Local route failed — turn ON 'Internet P2P (STUN)' or use Firebase Live."
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (peerObj.disposed) return;
      trace(slotId, `connectionState → ${pc.connectionState}`);
      if ((pc.connectionState === "failed" || pc.connectionState === "closed") && peerObj.state !== pc.connectionState) {
        clearConnectTimer(peerObj);
        peerObj.state = pc.connectionState;
        emitStatus(slotId, pc.connectionState, { peerName: peerObj.peerName, peerId: peerObj.peerId });
      }
    };
    return peerObj;
  }

  /** Host creates a compact Invite Code (`PWO1z....`) for one friend phone. */
  async function createHostInvite(meta, onProgress) {
    if (!isSupported()) throw new Error("WebRTC direct P2P is not supported in this browser.");
    _role = "host";
    const slotId = (meta && meta.slotId) ? String(meta.slotId) : ("p_" + (++_slotSeq));
    if (_peers.has(slotId)) removePeer(slotId);
    const useStun = !!(meta && meta.useStun);
    const peerObj = createPeer(slotId, useStun);
    if (meta && meta.peerName) peerObj.peerName = meta.peerName;
    if (meta && meta.peerId) peerObj.peerId = meta.peerId;
    const dc = peerObj.pc.createDataChannel("parikshawala-quiz", { ordered: true });
    wireChannel(slotId, dc, peerObj);

    if (onProgress) onProgress(25, "Creating direct offer...");
    const offer = await peerObj.pc.createOffer();
    await peerObj.pc.setLocalDescription(offer);

    if (onProgress) onProgress(50, useStun ? "Gathering Wi-Fi & STUN routes..." : "Gathering local Wi-Fi / hotspot route...");
    const ice = await waitForIceComplete(
      peerObj.pc,
      useStun ? 3500 : 2800,
      (n) => {
        if (onProgress) onProgress(Math.min(85, 50 + n * 10), `Found ${n} route${n > 1 ? "s" : ""}...`);
      },
      (m) => trace(slotId, m)
    );

    const desc = peerObj.pc.localDescription;
    if (onProgress) onProgress(92, "Packing invite code...");
    const code = await encodePacket("PWO1", {
      s: desc.sdp,
      h: meta.hostName || "Host",
      r: meta.roomCode || "PW",
      c: meta.count || 4,
      m: meta.mode || "chapter",
      sc: meta.scope || "Quiz",
      t: meta.timerSec || 0,
      st: useStun ? 1 : 0
    });
    peerObj.state = "awaiting_answer";
    emitStatus(slotId, "awaiting_answer", { candidateCount: ice.count });
    if (onProgress) onProgress(100, ice.count ? `Invite ready (${ice.count} route${ice.count > 1 ? "s" : ""})` : "Invite ready (0 routes — check network!)");
    trace(slotId, `Encoded PWO1 (${code.length} chars, ${ice.count} candidates)`);
    return { slotId, code, candidateCount: ice.count, candidateTypes: ice.types };
  }

  /** Host applies a friend's Reply Code (`PWA1z....`) to finish the direct phone-to-phone link. */
  async function acceptFriendReply(slotId, rawCode) {
    const pkt = await decodePacket(rawCode);
    if (!pkt || pkt.prefix !== "PWA1" || !pkt.data || !pkt.data.s) {
      throw new Error("Invalid Reply Code. Paste the PWA1... code from your friend's phone.");
    }
    const peerObj = _peers.get(slotId);
    if (!peerObj || peerObj.disposed) throw new Error("Invite slot not found. Tap 'Invite Friend' again.");
    if (peerObj.pc.signalingState !== "have-local-offer") {
      trace(slotId, `Ignored duplicate answer (signalingState: ${peerObj.pc.signalingState})`);
      return { peerName: peerObj.peerName, peerId: peerObj.peerId, lang: pkt.data.l || "EN" };
    }
    peerObj.peerName = pkt.data.n || peerObj.peerName || "Friend";
    peerObj.peerId = pkt.data.id || peerObj.peerId || slotId;
    trace(slotId, `Applying SDP answer from ${peerObj.peerName}...`);
    await peerObj.pc.setRemoteDescription({ type: "answer", sdp: pkt.data.s });
    peerObj.state = "connecting";
    emitStatus(slotId, "connecting", { peerName: peerObj.peerName, peerId: peerObj.peerId });

    clearConnectTimer(peerObj);
    peerObj.connectTimer = setTimeout(() => {
      if (!peerObj.disposed && peerObj.state === "connecting") {
        trace(slotId, `TIMEOUT: still "${peerObj.pc.iceConnectionState}" after 12s`);
        emitStatus(slotId, "failed", {
          peerName: peerObj.peerName,
          peerId: peerObj.peerId,
          reason: "Connection timed out (12s). Try enabling 'Internet P2P (STUN)' or switch to 'Firebase Live'."
        });
      }
    }, 12000);

    return { peerName: peerObj.peerName, peerId: peerObj.peerId, lang: pkt.data.l || "EN" };
  }

  /** Friend accepts Host's Invite Code (`PWO1z....`) and gets back a compact Reply Code (`PWA1z....`). */
  async function acceptHostInvite(rawCode, myPlayer, onProgress) {
    if (!isSupported()) throw new Error("WebRTC direct P2P is not supported in this browser.");
    const pkt = await decodePacket(rawCode);
    if (!pkt || pkt.prefix !== "PWO1" || !pkt.data || !pkt.data.s) {
      throw new Error("Invalid Invite Code. Paste the PWO1... code from the Host phone.");
    }
    closeAll();
    _role = "guest";
    const slotId = "host";
    const useStun = !!pkt.data.st;
    const peerObj = createPeer(slotId, useStun);
    peerObj.peerName = pkt.data.h || "Host";
    peerObj.pc.ondatachannel = (ev) => wireChannel(slotId, ev.channel, peerObj);

    if (onProgress) onProgress(30, "Reading host invite...");
    await peerObj.pc.setRemoteDescription({ type: "offer", sdp: pkt.data.s });

    if (onProgress) onProgress(55, "Creating reply...");
    const answer = await peerObj.pc.createAnswer();
    await peerObj.pc.setLocalDescription(answer);

    if (onProgress) onProgress(70, useStun ? "Gathering Wi-Fi & STUN routes..." : "Gathering local Wi-Fi / hotspot route...");
    const ice = await waitForIceComplete(
      peerObj.pc,
      useStun ? 3500 : 2800,
      null,
      (m) => trace(slotId, m)
    );

    const desc = peerObj.pc.localDescription;
    if (onProgress) onProgress(92, "Packing reply code...");
    const replyCode = await encodePacket("PWA1", {
      s: desc.sdp,
      n: (myPlayer && myPlayer.name) || "Friend",
      id: (myPlayer && myPlayer.id) || ("f_" + Date.now()),
      l: (myPlayer && myPlayer.lang) || "EN"
    });
    peerObj.state = "awaiting_host";
    emitStatus(slotId, "awaiting_host", { peerName: peerObj.peerName, candidateCount: ice.count });
    if (onProgress) onProgress(100, ice.count ? `Reply ready (${ice.count} route${ice.count > 1 ? "s" : ""})` : "Reply ready (0 routes!)");
    trace(slotId, `Encoded PWA1 (${replyCode.length} chars, ${ice.count} candidates)`);
    return {
      replyCode,
      candidateCount: ice.count,
      candidateTypes: ice.types,
      roomMeta: {
        hostName: pkt.data.h || "Host",
        roomCode: pkt.data.r || "PW",
        count: pkt.data.c || 4,
        mode: pkt.data.m || "chapter",
        scope: pkt.data.sc || "Quiz",
        timerSec: pkt.data.t || 0,
        useStun
      }
    };
  }

  function sendTo(slotId, msg) {
    const p = _peers.get(slotId);
    if (p && !p.disposed && p.dc && p.dc.readyState === "open") {
      try {
        p.dc.send(JSON.stringify(msg));
        trace(slotId, `TX {type:"${msg.type}"}`);
        return true;
      } catch (_) {}
    }
    return false;
  }

  function broadcast(msg, excludeSlotId) {
    const raw = JSON.stringify(msg);
    let sent = 0;
    _peers.forEach((p, sid) => {
      if (excludeSlotId && sid === excludeSlotId) return;
      if (!p.disposed && p.dc && p.dc.readyState === "open") {
        try { p.dc.send(raw); sent++; trace(sid, `TX {type:"${msg.type}"}`); } catch (_) {}
      }
    });
    return sent;
  }

  function getConnectedCount() {
    let n = 0;
    _peers.forEach((p) => { if (!p.disposed && p.dc && p.dc.readyState === "open") n++; });
    return n;
  }

  function getRole() { return _role; }

  function removePeer(slotId) {
    const p = _peers.get(slotId);
    if (!p) return;
    p.disposed = true;
    clearConnectTimer(p);
    try {
      if (p.dc) {
        p.dc.onopen = null; p.dc.onclose = null; p.dc.onerror = null; p.dc.onmessage = null;
        p.dc.close();
      }
    } catch (_) {}
    try {
      p.pc.oniceconnectionstatechange = null;
      p.pc.onconnectionstatechange = null;
      p.pc.ondatachannel = null;
      p.pc.close();
    } catch (_) {}
    _peers.delete(slotId);
  }

  function closeAll() {
    Array.from(_peers.keys()).forEach((k) => removePeer(k));
    _peers.clear();
    _role = "";
  }

  window.PW_P2P = {
    isSupported,
    encodePacket,
    decodePacket,
    compactQuestion,
    expandQuestion,
    setHandlers,
    createHostInvite,
    acceptFriendReply,
    acceptHostInvite,
    sendTo,
    broadcast,
    getConnectedCount,
    getRole,
    closeAll
  };
})();
