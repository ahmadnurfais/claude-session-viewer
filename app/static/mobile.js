// Mobile navigation is independent of persisted desktop column widths.
let mobilePanel = "projects";
const mobileViewport = window.matchMedia("(max-width: 900px)");

function showMobilePanel(panel) {
  mobilePanel = panel;
  document.getElementById("app").dataset.mobilePanel = panel;
  for (const button of document.querySelectorAll("button[data-mobile-panel]")) {
    if (button.dataset.mobilePanel === panel) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  }
  document.querySelector('button[data-mobile-panel="projects"]').textContent =
    state.mode === "backup" ? "Backup dates" : "Projects";
  document.getElementById("mobile-backup-projects").hidden = !(
    state.mode === "backup" &&
    state.activeBackupDate &&
    state.activeBackupProject
  );
  if (mobileViewport.matches) {
    const focused = document.activeElement;
    if (focused?.closest("#panel-projects, #panel-sessions, #panel-content")) {
      focused.blur();
    }
  }
  if (panel === "content" && state.renderMarkdown) {
    renderMermaidDiagrams(document.getElementById("content-area"));
  }
}

function showBackupProjects() {
  state.activeBackupProject = null;
  resetSessionSearch();
  document.getElementById("panel-sessions-label").textContent =
    "Backup projects";
  renderBackupProjects();
  showMobilePanel("sessions");
}

document.addEventListener("DOMContentLoaded", () => {
  showMobilePanel(mobilePanel);
});
