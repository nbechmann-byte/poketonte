import {
  BODY_STYLES,
  ELEMENT_CATALOG,
  FUN_PRESETS,
  HAT_STYLES,
  HEAD_STYLES,
  LEGS_STYLES,
  MULTI_TILE_MAP,
  SHOP_UPGRADES,
  TILE_SIZE,
  TOOL_META,
} from "./config.js?v=8";
import { extractMultiPropsFromGrid, normalizeGrid } from "./logic.js?v=8";
import { drawAvatar, drawToolInHand } from "./render_avatar.js?v=8";
import { drawMultiProp } from "./render_props.js?v=8";
import { drawLawnBaseTile, drawTileByCode, getBorderNeighbors } from "./render_tiles.js?v=8";
import {
  buyProfileUpgrade,
  defaultAvatar,
  getLevelStars,
  makeProfileEntry,
  sanitizeProfileName,
  saveProfilesStore,
  totalProfileStars,
} from "./storage.js?v=8";

function starsHtml(count, big = false) {
  let out = "";
  for (let i = 0; i < 3; i++) {
    out += i < count ? "★" : `<span class="star-off">★</span>`;
  }
  return `<span class="${big ? "stars-big" : "stars-inline"}">${out}</span>`;
}

function renderAvatarCanvas(canvas, avatar, tool = "mower", size = 96) {
  canvas.width = 56;
  canvas.height = 56;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 56, 56);
  drawAvatar(ctx, 26, 36, "DOWN", tool, true, 0.35, 0.4, avatar, 2, 8, 1);
}

function renderMiniMap(canvas, level) {
  const norm = normalizeGrid(level.grid);
  const rows = norm.length;
  const cols = norm[0].length;
  canvas.width = cols * TILE_SIZE;
  canvas.height = rows * TILE_SIZE;
  const ctx = canvas.getContext("2d");
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const tok = norm[y][x];
      const code = tok === "B" ? "g" : tok;
      const nbrs = code === "#" || code === "0" ? getBorderNeighbors(norm, x, y) : null;
      drawTileByCode(ctx, x, y, code, 0.5, nbrs, null);
    }
  }
  for (const p of extractMultiPropsFromGrid(norm)) {
    drawMultiProp(ctx, p.code, p.x, p.y, p.w, p.h, 0.5);
  }
}

export class ModalUI {
  constructor(overlayEl, cardEl, sfx) {
    this.overlay = overlayEl;
    this.card = cardEl;
    this.sfx = sfx;
  }

  hide() {
    this.overlay.classList.add("hidden");
    this.card.innerHTML = "";
    this.card.classList.remove("compact");
  }

  _show(compact = false) {
    this.card.classList.toggle("compact", compact);
    this.overlay.classList.remove("hidden");
  }

  showProfileSelector(profiles, levels, currentIdx, onPlay) {
    let selected = Math.max(0, Math.min(currentIdx, profiles.length - 1));
    const render = () => {
      this._show(false);
      const cur = profiles[selected];
      const totalLvl = levels.length;
      this.card.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">POKÉTONTE — CHOIX DU PROFIL</h2>
          <div style="display:flex;gap:6px;">
            <button id="mShopBtn" class="gbc-btn btn-orange">BOUTIQUE</button>
            <button id="mAtlasBtn" class="gbc-btn btn-blue">ATLAS</button>
          </div>
        </div>
        <div class="profile-grid">
          <div id="mProfList" class="profile-list"></div>
          <div class="profile-preview">
            <canvas id="mPrevAv"></canvas>
            <strong>${cur.profile_name}</strong>
            <div style="font-size:12px;">Niveau : ${Math.min(cur.level_idx + 1, totalLvl)}/${totalLvl}</div>
            <div style="font-size:12px;color:#9c5c10;font-weight:700;">Étoiles : ${totalProfileStars(cur)}/${totalLvl * 3}</div>
            <div style="font-size:12px;color:#1e7a34;font-weight:700;">Pièces : ${cur.coins} pts</div>
            <div style="font-size:12px;color:#2460b0;font-weight:700;">Score : ${cur.score}</div>
          </div>
        </div>
        <div class="btn-row">
          <div style="display:flex;gap:6px;">
            <button id="mNewProf" class="gbc-btn btn-blue">+ NOUVEAU</button>
            <button id="mEditProf" class="gbc-btn btn-orange">ÉDITER</button>
            ${profiles.length > 1 ? `<button id="mDelProf" class="gbc-btn btn-red">SUPPR.</button>` : ""}
          </div>
          <button id="mPlayBtn" class="gbc-btn btn-green">JOUER ▶</button>
        </div>
      `;

      const listEl = this.card.querySelector("#mProfList");
      profiles.forEach((p, idx) => {
        const row = document.createElement("div");
        row.className = `profile-item ${idx === selected ? "selected" : ""}`;
        const c = document.createElement("canvas");
        renderAvatarCanvas(c, p.avatar, null, 44);
        const info = document.createElement("div");
        info.innerHTML = `
          <div style="font-weight:700;font-size:13px;">${idx === selected ? "▶ " : ""}${p.profile_name}</div>
          <div style="font-size:11px;color:#405840;">Niv ${Math.min(p.level_idx + 1, totalLvl)}/${totalLvl} • ★ ${totalProfileStars(p)} • ${p.coins} pts</div>
        `;
        row.append(c, info);
        row.onclick = () => {
          selected = idx;
          this.sfx.play("tool_switch");
          render();
        };
        listEl.appendChild(row);
      });

      renderAvatarCanvas(this.card.querySelector("#mPrevAv"), cur.avatar, "mower", 112);

      this.card.querySelector("#mShopBtn").onclick = () => {
        this.showShop(cur, profiles, () => render());
      };
      this.card.querySelector("#mAtlasBtn").onclick = () => {
        this.showAtlas(levels, cur, cur.level_idx, (chosen) => {
          if (chosen !== null) {
            cur.level_idx = chosen;
            saveProfilesStore(profiles);
          }
          render();
        });
      };
      this.card.querySelector("#mNewProf").onclick = () => {
        const fresh = makeProfileEntry({ profile_name: "Nouveau", avatar: defaultAvatar() });
        this.showAvatarEditor(fresh, true, (edited) => {
          if (edited) {
            profiles.push(edited);
            selected = profiles.length - 1;
            saveProfilesStore(profiles);
          }
          render();
        });
      };
      this.card.querySelector("#mEditProf").onclick = () => {
        this.showAvatarEditor(cur, false, (edited) => {
          if (edited) {
            profiles[selected] = edited;
            saveProfilesStore(profiles);
          }
          render();
        });
      };
      const delBtn = this.card.querySelector("#mDelProf");
      if (delBtn) {
        delBtn.onclick = () => {
          profiles.splice(selected, 1);
          selected = Math.max(0, selected - 1);
          saveProfilesStore(profiles);
          render();
        };
      }
      this.card.querySelector("#mPlayBtn").onclick = () => {
        this.hide();
        onPlay(selected);
      };
    };
    render();
  }

  showAvatarEditor(entry, isNew, onDone) {
    let nameVal = isNew ? "" : entry.profile_name;
    const av = { ...entry.avatar };
    const parts = [
      ["Tête", "head", HEAD_STYLES],
      ["Chapeau", "hat", HAT_STYLES],
      ["Haut", "body", BODY_STYLES],
      ["Bas", "legs", LEGS_STYLES],
    ];

    const render = () => {
      this._show(false);
      this.card.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">${isNew ? "NOUVEAU PROFIL" : "ÉDITER LE PROFIL"}</h2>
          <button id="edCancel" class="gbc-btn btn-sub">ANNULER</button>
        </div>
        <div class="editor-grid">
          <div class="profile-preview">
            <canvas id="edAvCanvas"></canvas>
            <strong>${sanitizeProfileName(nameVal || "Jardinier")}</strong>
          </div>
          <div class="editor-controls">
            <input id="edNameInput" class="name-input" maxlength="16" placeholder="Nom du jardinier..." value="${nameVal.replace(/"/g, "&quot;")}" />
            <div id="edParts"></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;" id="edPresets"></div>
          </div>
        </div>
        <div class="btn-row">
          <span></span>
          <button id="edSave" class="gbc-btn btn-green">VALIDER ✓</button>
        </div>
      `;

      const avCanvas = this.card.querySelector("#edAvCanvas");
      renderAvatarCanvas(avCanvas, av, "mower", 120);

      const input = this.card.querySelector("#edNameInput");
      input.oninput = () => {
        nameVal = input.value;
      };

      const partsBox = this.card.querySelector("#edParts");
      for (const [label, key, list] of parts) {
        const curName = list[av[key] % list.length][0];
        const row = document.createElement("div");
        row.className = "editor-row";
        row.innerHTML = `
          <span>${label}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <button class="gbc-btn btn-light" data-d="-1">◀</button>
            <span style="min-width:128px;text-align:center;">${curName}</span>
            <button class="gbc-btn btn-light" data-d="1">▶</button>
          </div>
        `;
        row.querySelectorAll("button").forEach((b) => {
          b.onclick = () => {
            const d = Number(b.dataset.d);
            av[key] = (av[key] + d + list.length) % list.length;
            this.sfx.play("tool_switch");
            render();
          };
        });
        partsBox.appendChild(row);
      }

      const presetsEl = this.card.querySelector("#edPresets");
      for (const [pName, preset] of FUN_PRESETS) {
        const btn = document.createElement("button");
        btn.className = "gbc-btn btn-light";
        btn.textContent = pName;
        btn.onclick = () => {
          Object.assign(av, preset);
          this.sfx.play("tool_switch");
          render();
        };
        presetsEl.appendChild(btn);
      }

      this.card.querySelector("#edCancel").onclick = () => onDone(null);
      this.card.querySelector("#edSave").onclick = () => {
        const updated = makeProfileEntry({
          ...entry,
          profile_name: sanitizeProfileName(nameVal),
          avatar: av,
        });
        onDone(updated);
      };
    };
    render();
  }

  showShop(profile, profiles, onBack) {
    let feedback = "Achète des améliorations durables pour ce profil !";
    let fbCol = "#405840";

    const render = () => {
      this._show(false);
      this.card.innerHTML = `
        <div class="modal-header">
          <div>
            <h2 class="modal-title">BOUTIQUE DU JARDINIER</h2>
            <div style="font-size:12px;color:#9c5c10;font-weight:700;">${profile.profile_name} • PIÈCES DISPO : ${profile.coins} PTS</div>
          </div>
          <button id="shBack" class="gbc-btn btn-blue">RETOUR</button>
        </div>
        <div id="shList" class="shop-list"></div>
        <div class="shop-feedback" style="color:${fbCol};">${feedback}</div>
      `;

      const listEl = this.card.querySelector("#shList");
      for (const spec of SHOP_UPGRADES) {
        const lvl = profile.upgrades[spec.id] || 0;
        const maxLvl = spec.costs.length;
        const isMax = lvl >= maxLvl;
        const cost = isMax ? 0 : spec.costs[lvl];
        const canBuy = !isMax && profile.coins >= cost;

        const row = document.createElement("div");
        row.className = "shop-row";
        row.innerHTML = `
          <div>
            <div style="font-weight:700;font-size:13px;">${spec.name} (Niv. ${lvl}/${maxLvl})</div>
            <div style="font-size:11px;color:#405840;">${spec.desc}</div>
            <div class="pip-row">
              ${Array.from({ length: maxLvl }, (_, i) => `<div class="pip ${i < lvl ? "filled" : ""}"></div>`).join("")}
            </div>
          </div>
          <button class="gbc-btn ${isMax ? "btn-sub" : canBuy ? "btn-green" : "btn-sub"}">${isMax ? "MAX" : `ACHETER (${cost})`}</button>
        `;
        row.querySelector("button").onclick = () => {
          const res = buyProfileUpgrade(profile, spec.id);
          feedback = res.message;
          fbCol = res.ok ? "#1c8030" : "#b82424";
          this.sfx.play(res.ok ? "battery" : "bag_full");
          if (res.ok) saveProfilesStore(profiles);
          render();
        };
        listEl.appendChild(row);
      }

      this.card.querySelector("#shBack").onclick = () => onBack();
    };
    render();
  }

  showAtlas(levels, profile, initialIdx, onClose) {
    let tab = "LEVELS";
    let selLvl = Math.max(0, Math.min(initialIdx, levels.length - 1));

    const render = () => {
      this._show(false);
      this.card.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">ATLAS POKÉTONTE</h2>
          <button id="atBack" class="gbc-btn btn-blue">FERMER</button>
        </div>
        <div class="tab-bar">
          <button class="gbc-btn ${tab === "LEVELS" ? "btn-green" : "btn-light"}" data-tab="LEVELS">NIVEAUX (${levels.length})</button>
          <button class="gbc-btn ${tab === "TOOLS" ? "btn-green" : "btn-light"}" data-tab="TOOLS">OUTILS (5)</button>
          <button class="gbc-btn ${tab === "ELEMENTS" ? "btn-green" : "btn-light"}" data-tab="ELEMENTS">ÉLÉMENTS (${ELEMENT_CATALOG.length})</button>
        </div>
        <div id="atBody"></div>
      `;

      this.card.querySelector("#atBack").onclick = () => onClose(null);
      this.card.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.onclick = () => {
          tab = btn.dataset.tab;
          this.sfx.play("tool_switch");
          render();
        };
      });

      const body = this.card.querySelector("#atBody");
      if (tab === "LEVELS") {
        const cur = levels[selLvl];
        body.innerHTML = `
          <div class="atlas-grid">
            <div id="atLvlList" class="atlas-list"></div>
            <div class="atlas-preview">
              <div style="font-weight:700;font-size:13px;">${cur.name} ${starsHtml(getLevelStars(profile, selLvl))}</div>
              <div style="font-size:11px;color:#405840;">Temps: ${cur.time_limit}s • Essence: ${cur.mower_energy} • Bac: ${cur.mower_bag_max}</div>
              <canvas id="atMini"></canvas>
              <button id="atChooseBtn" class="gbc-btn btn-green">JOUER CE NIVEAU ▶</button>
            </div>
          </div>
        `;
        const listEl = body.querySelector("#atLvlList");
        levels.forEach((lvl, i) => {
          const r = document.createElement("div");
          r.className = `atlas-lvl-row ${i === selLvl ? "selected" : ""}`;
          r.innerHTML = `<span>${i === selLvl ? "▶ " : ""}${lvl.name}</span>${starsHtml(getLevelStars(profile, i))}`;
          r.onclick = () => {
            selLvl = i;
            this.sfx.play("tool_switch");
            render();
          };
          listEl.appendChild(r);
        });
        const selEl = listEl.children[selLvl];
        if (selEl) selEl.scrollIntoView({ block: "nearest" });
        renderMiniMap(body.querySelector("#atMini"), cur);
        body.querySelector("#atChooseBtn").onclick = () => onClose(selLvl);
      } else if (tab === "TOOLS") {
        const list = document.createElement("div");
        list.className = "catalog-list";
        for (const t of TOOL_META) {
          const row = document.createElement("div");
          row.className = "catalog-row";
          const c = document.createElement("canvas");
          c.width = 48;
          c.height = 36;
          const cctx = c.getContext("2d");
          drawToolInHand(cctx, 12, 19, "RIGHT", t.id, 0.3, 0.5, 2);
          const txt = document.createElement("div");
          txt.innerHTML = `<div style="font-weight:700;font-size:13px;color:${t.accent};">[${t.key}] ${t.name}</div><div style="font-size:11px;color:#405840;">${t.desc}</div>`;
          row.append(c, txt);
          list.appendChild(row);
        }
        body.appendChild(list);
      } else {
        const list = document.createElement("div");
        list.className = "catalog-list";
        for (const [code, label, desc] of ELEMENT_CATALOG) {
          const row = document.createElement("div");
          row.className = "catalog-row";
          const c = document.createElement("canvas");
          const spec = MULTI_TILE_MAP[code];
          if (spec) {
            const [, , mw, mh] = spec;
            c.width = mw * TILE_SIZE;
            c.height = mh * TILE_SIZE;
            const cctx = c.getContext("2d");
            for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) drawLawnBaseTile(cctx, x, y);
            drawMultiProp(cctx, code, 0, 0, mw, mh, 0.5);
            c.style.width = `${Math.min(72, mw * 24)}px`;
            c.style.height = "auto";
          } else {
            c.width = TILE_SIZE;
            c.height = TILE_SIZE;
            c.style.width = "36px";
            c.style.height = "36px";
            drawTileByCode(c.getContext("2d"), 0, 0, code, 0.5);
          }
          const txt = document.createElement("div");
          txt.innerHTML = `<div style="font-weight:700;font-size:12px;">[${code}] ${label}</div><div style="font-size:11px;color:#405840;">${desc}</div>`;
          row.append(c, txt);
          list.appendChild(row);
        }
        body.appendChild(list);
      }
    };
    render();
  }

  showPause(actions, touchConfig = null) {
    const render = () => {
      this._show(true);
      const modeHtml = touchConfig
        ? `
        <div class="mode-picker-box">
          <div style="font-size:12px;font-weight:700;">CONTRÔLE TACTILE (ANDROID / MOBILE)</div>
          <div class="mode-picker-grid">
            ${touchConfig.modes
              .map(
                (m) =>
                  `<button class="gbc-btn ${m.id === touchConfig.current ? "btn-green" : "btn-light"}" data-tmode="${m.id}" type="button">${m.label}</button>`
              )
              .join("")}
          </div>
          <div class="mode-picker-desc">${touchConfig.modes.find((m) => m.id === touchConfig.current)?.desc || ""}</div>
        </div>`
        : "";

      this.card.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">PAUSE</h2>
        </div>
        <div class="pause-list">
          <button id="pResume" class="gbc-btn btn-green">REPRENDRE  [P / ÉCHAP]</button>
          <button id="pRestart" class="gbc-btn btn-light">RECOMMENCER LE NIVEAU  [R]</button>
          <button id="pShop" class="gbc-btn btn-orange">BOUTIQUE D'OUTILS  [B]</button>
          <button id="pAtlas" class="gbc-btn btn-blue">ATLAS & CHOISIR UN NIVEAU</button>
          <button id="pProfile" class="gbc-btn btn-sub">CHANGER DE PROFIL</button>
        </div>
        ${modeHtml}
      `;
      this.card.querySelector("#pResume").onclick = () => actions.resume();
      this.card.querySelector("#pRestart").onclick = () => actions.restart();
      this.card.querySelector("#pShop").onclick = () => actions.shop();
      this.card.querySelector("#pAtlas").onclick = () => actions.atlas();
      this.card.querySelector("#pProfile").onclick = () => actions.profile();

      if (touchConfig) {
        this.card.querySelectorAll("[data-tmode]").forEach((btn) => {
          btn.onclick = () => {
            touchConfig.current = btn.dataset.tmode;
            touchConfig.onSelect(btn.dataset.tmode);
            this.sfx.play("tool_switch");
            render();
          };
        });
      }
    };
    render();
  }

  showBriefing(tip, onNext) {
    this._show(true);
    this.card.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title" style="color:#a82424;">${tip.title}</h2>
      </div>
      <div style="font-size:13px;line-height:1.5;">
        ${tip.lines.map((l) => `<p style="margin:6px 0;">${l}</p>`).join("")}
      </div>
      <div class="btn-row">
        <span></span>
        <button id="brOk" class="gbc-btn btn-blue">CONTINUER [ENTRÉE]</button>
      </div>
    `;
    this.card.querySelector("#brOk").onclick = () => onNext();
  }

  showWin(report, gain, bestCombo, coins, handlers) {
    this._show(true);
    const finMark = report.finitions_ok ? "✓" : "✗";
    const spdMark = report.speed_ok ? "✓" : "✗";
    this.card.innerHTML = `
      ${starsHtml(report.stars, true)}
      <h2 class="modal-title" style="text-align:center;color:#1c8030;">NIVEAU RÉUSSI ! +${gain} PTS</h2>
      <div class="win-check">
        [${finMark}] ${report.finitions_label} &nbsp;|&nbsp; [${spdMark}] Chrono rapide &nbsp;|&nbsp; Série max : x${bestCombo}
      </div>
      <div style="text-align:center;font-size:12px;font-weight:700;color:#9c5c10;">
        Pièces disponibles : ${coins} pts
      </div>
      <div class="btn-row" style="justify-content:center;">
        <button id="wReplay" class="gbc-btn btn-light">REJOUER [R]</button>
        <button id="wShop" class="gbc-btn btn-orange">BOUTIQUE [B]</button>
        <button id="wNext" class="gbc-btn btn-green">SUIVANT ▶ [ENTRÉE]</button>
      </div>
    `;
    this.card.querySelector("#wReplay").onclick = () => handlers.replay();
    this.card.querySelector("#wShop").onclick = () => handlers.shop();
    this.card.querySelector("#wNext").onclick = () => handlers.next();
  }

  showLose(reason, onRetry, onPause) {
    this._show(true);
    this.card.innerHTML = `
      <h2 class="modal-title" style="text-align:center;color:#b82020;">NIVEAU PERDU !</h2>
      <p style="text-align:center;font-weight:700;margin:4px 0;">${reason}</p>
      <div class="btn-row" style="justify-content:center;">
        <button id="lMenu" class="gbc-btn btn-sub">MENU</button>
        <button id="lRetry" class="gbc-btn btn-red">RECOMMENCER [ENTRÉE / R]</button>
      </div>
    `;
    this.card.querySelector("#lMenu").onclick = () => onPause();
    this.card.querySelector("#lRetry").onclick = () => onRetry();
  }
}
