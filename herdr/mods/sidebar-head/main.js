import { View, div, image, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { theme, run, window, shared, setShared, updates, layout, spaces, nextCommand, checking } from "herdr";

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

const PANELS = [
  { id: "files", label: "Files", icon: "mods/files/file.svg" },
  { id: "changes", label: "Changes", icon: "mods/changes/changes.svg" },
];

function toggleSidebar() {
  const width = find(layout(), "sidebar")?.size?.px;
  const rail = (width ?? Infinity) < 160;
  if (!rail) setShared("sidebar.width", width);
  run("layout.resize", { id: "sidebar", px: rail ? (shared("sidebar.width") ?? 300) : window()?.platform === "macos" ? 76 : 44 });
}

function panelShown(id) {
  const root = layout();
  const panel = find(root, "panel");
  return Boolean(panel && !panel.hidden && find(root, "panel-body")?.active === id);
}

function togglePanel(id) {
  if (panelShown(id)) run("layout.hide", { id: "panel" });
  else { run("layout.select", { stack: "panel-body", child: id }); run("layout.show", { id: "panel" }); }
}

export default class SidebarHead extends View {
  init(_props, cx) {
    try { this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}"); } catch { this.panels = {}; }
    if (!this.panels || typeof this.panels !== "object" || Array.isArray(this.panels)) this.panels = {};
    if (checking()) return;
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        if (command === "rail") toggleSidebar();
        else if (PANELS.some(({ id }) => id === command) && (shared("workspace.panels") ?? ["files", "changes"]).includes(command)) togglePanel(command);
      }
    });
  }

  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id;
      this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000 };
          if (want) { run("layout.select", { stack: "panel-body", child: want }); run("layout.show", { id: "panel" }); }
          else run("layout.hide", { id: "panel" });
          return;
        }
      }
    }
    if (this.pending) {
      if (this.pending.want !== now && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  button(id, icon, tooltip, action, on = false) {
    const t = theme();
    return div().id(id).relative().size(26).flex_none().flex().items_center().justify_center().rounded(6)
      .text_color(on ? t.foreground : t.muted).when(on, el => el.bg(t.selected))
      .hover(s => s.bg(t.hover).text_color(t.foreground)).tooltip(tooltip)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action)
      .child(svg(icon).size(15));
  }

  render() {
    const t = theme();
    const root = layout();
    const width = find(root, "sidebar")?.size?.px ?? Infinity;
    const collapsed = width < 160;
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const enabled = shared("workspace.panels") ?? ["files", "changes"];
    this.syncPanel(spaces().find(space => space.active), panel, body, enabled);
    const updateReady = Boolean(updates().app.ready);
    const updateDot = () => div().absolute().top(4).right(4).size(6).rounded_full().bg(t.accent);
    const panelButton = ({ id, label, icon }) => this.button(`panel-${id}`, icon, label, () => togglePanel(id), panelShown(id));
    return h_flex().size_full().bg(t.chrome).pl(collapsed ? 6 : 14).pr(10).gap(4).items_center().text_size(13.5)
      .when(window()?.platform === "macos" && !window()?.fullscreen && !collapsed, el => el.pl(76))
      .when(!collapsed, el => el
        .child(h_flex().flex_1().min_w(0).items_center().child(image("frame/welcome/herdr.png").size(20).rounded(5)))
        .children(PANELS.filter(({ id }) => enabled.includes(id)).map(panelButton))
        .child(this.button("search", "mods/workspace-chrome/search.svg", "Find", () => run("mod.open", { name: "picker" })))
        .child(this.button("machine", "mods/workspace-chrome/server.svg", "Add machine", () => run("mod.open", { name: "machine-add" })))
        .child(this.button("settings", "mods/workspace-chrome/settings.svg", updateReady ? "Settings: update ready" : "Settings", () => run("app.settings"))
          .when(updateReady, el => el.child(updateDot()))))
      .when(!(collapsed && window()?.platform === "macos"), el => el.child(this.button("sidebar-toggle", "mods/workspace-chrome/sidebar.svg", collapsed ? (updateReady ? "Expand sidebar: update ready" : "Expand sidebar") : "Collapse sidebar", toggleSidebar)
        .when(collapsed && updateReady, el => el.child(updateDot()))));
  }
}
