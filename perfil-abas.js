export function selectProfileTab(key, { updateHash = false, focus = false } = {}) {
  const tabs = [...document.querySelectorAll("[data-profile-tab]")];
  const selected = tabs.find(tab => tab.dataset.profileTab === key);
  if (!selected) return false;
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    panel.hidden = !active;
  }
  if (updateHash) history.replaceState(null, "", `#${selected.getAttribute("aria-controls")}`);
  if (focus) selected.focus();
  return true;
}

export function setupProfileTabs() {
  const tabs = [...document.querySelectorAll("[data-profile-tab]")];
  function selectFromHash() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const panel = target?.closest("[data-profile-panel]");
    if (panel) selectProfileTab(panel.dataset.profilePanel);
    else if (!id) selectProfileTab("ficha");
  }
  for (const [index, tab] of tabs.entries()) {
    const choose = () => selectProfileTab(tab.dataset.profileTab, { updateHash:true });
    tab.addEventListener("click", choose);
    tab.addEventListener("keydown", event => {
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
          : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      selectProfileTab(tabs[next].dataset.profileTab, { updateHash:true, focus:true });
    });
  }
  window.addEventListener("hashchange", selectFromHash);
  selectFromHash();
}
