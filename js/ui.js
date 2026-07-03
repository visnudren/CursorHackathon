import { el } from "./utils.js";
import { icons } from "./icons.js";

const toastRoot = document.getElementById("toastRoot");

export function toast(message, opts = {}) {
  const node = el(`
    <div class="toast" role="status">
      ${opts.icon ? `<span style="display:inline-flex">${opts.icon}</span>` : ""}
      <span>${message}</span>
    </div>
  `);
  toastRoot.appendChild(node);
  const life = opts.duration || 2600;
  const remove = () => {
    node.classList.add("leaving");
    setTimeout(() => node.remove(), 180);
  };
  setTimeout(remove, life);
  return remove;
}

let activeModalCleanup = null;

export function openModal({ title, subtitle, bodyNode, actions = [], onClose } = {}) {
  closeModal();

  const backdrop = el(`<div class="modal-backdrop"></div>`);
  const modal = el(`
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <h2></h2>
          ${subtitle ? `<p></p>` : ""}
        </div>
        <button class="icon-btn" data-close aria-label="Close">${icons.close}</button>
      </div>
      <div class="modal-body"></div>
      <div class="modal-actions"></div>
    </div>
  `);
  modal.querySelector("h2").textContent = title || "";
  if (subtitle) modal.querySelector(".modal-header p").textContent = subtitle;
  if (bodyNode) modal.querySelector(".modal-body").appendChild(bodyNode);

  const actionsWrap = modal.querySelector(".modal-actions");
  if (actions.length === 0) actionsWrap.remove();
  actions.forEach((a) => {
    const btn = el(`<button class="btn ${a.className || "btn-ghost"}"></button>`);
    btn.textContent = a.label;
    btn.addEventListener("click", () => a.onClick && a.onClick(close));
    actionsWrap.appendChild(btn);
  });

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  function close() {
    backdrop.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKey);
    if (onClose) onClose();
    activeModalCleanup = null;
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }
  document.addEventListener("keydown", onKey);

  backdrop.addEventListener("mousedown", (e) => {
    if (e.target === backdrop) close();
  });
  modal.querySelector("[data-close]").addEventListener("click", close);

  activeModalCleanup = close;
  const firstInput = modal.querySelector("input, textarea, select, button.btn-primary");
  if (firstInput) setTimeout(() => firstInput.focus(), 60);

  return { close, modal };
}

export function closeModal() {
  if (activeModalCleanup) activeModalCleanup();
}

export function confirmDialog({ title, message, confirmLabel = "Delete", danger = true, onConfirm }) {
  const body = el(`<p style="color:var(--ink-soft); font-size:14px; line-height:1.55;"></p>`);
  body.textContent = message;
  openModal({
    title,
    bodyNode: body,
    actions: [
      { label: "Cancel", className: "btn-ghost", onClick: (close) => close() },
      {
        label: confirmLabel,
        className: danger ? "btn-danger" : "btn-primary",
        onClick: (close) => {
          onConfirm();
          close();
        },
      },
    ],
  });
}

let openMenuCleanup = null;
export function openMenu(anchorEl, items) {
  if (openMenuCleanup) openMenuCleanup();

  const menu = el(`<div class="menu" role="menu"></div>`);
  items.forEach((item) => {
    if (item === "divider") {
      menu.appendChild(el(`<div style="height:1px;background:var(--line);margin:5px 3px;"></div>`));
      return;
    }
    const btn = el(`<button class="menu-item ${item.danger ? "danger" : ""}" role="menuitem"></button>`);
    if (item.icon) btn.innerHTML = `<span style="display:inline-flex;width:16px">${item.icon}</span>`;
    btn.append(document.createTextNode(item.label));
    btn.addEventListener("click", () => {
      cleanup();
      item.onClick();
    });
    menu.appendChild(btn);
  });

  document.body.appendChild(menu);
  const rect = anchorEl.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  let left = rect.right - menuRect.width;
  let top = rect.bottom + 6;
  if (left < 8) left = rect.left;
  if (top + menuRect.height > window.innerHeight - 8) top = rect.top - menuRect.height - 6;
  menu.style.left = `${Math.max(8, left) + window.scrollX}px`;
  menu.style.top = `${top + window.scrollY}px`;

  function cleanup() {
    menu.remove();
    document.removeEventListener("mousedown", onDocClick, true);
    document.removeEventListener("keydown", onKey);
    openMenuCleanup = null;
  }
  function onDocClick(e) {
    if (!menu.contains(e.target) && e.target !== anchorEl) cleanup();
  }
  function onKey(e) {
    if (e.key === "Escape") cleanup();
  }
  setTimeout(() => document.addEventListener("mousedown", onDocClick, true), 0);
  document.addEventListener("keydown", onKey);
  openMenuCleanup = cleanup;
}
