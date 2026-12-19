import { invoke } from "@tauri-apps/api/core";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebglAddon } from "@xterm/addon-webgl";
import { listen } from "@tauri-apps/api/event";
import "@xterm/xterm/css/xterm.css";

interface EntryInfo {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
}
interface Listing {
  current: string;
  parent: string | null;
  entries: EntryInfo[];
}
//const pathEl = document.getElementById("path")!;
//const listEl = document.getElementById("list")!;
let selectedIndex = 0;


//let terminalReady = false;
//let syncingFromTerminal = false;
// 点击文件夹进入
//listEl.addEventListener("click", (e) => {
//  const li = (e.target as HTMLElement).closest("li");
//  if (!li || !li.dataset.path) return;

  // 同步选中索引
//  const items = Array.from(listEl.querySelectorAll("li"));
//  selectedIndex = items.indexOf(li as HTMLLIElement);
//  updateSelection();

//  if (li.dataset.dir !== "true") return;
//  void render(li.dataset.path);
//});

//listEl.addEventListener("keydown", (e) => {
//  const items = listEl.querySelectorAll("li");
//  if (items.length === 0) return;

//  if (e.key === "ArrowDown") {
//    e.preventDefault();
//    selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
//    updateSelection();
//  } else if (e.key === "ArrowUp") {
//    e.preventDefault();
//    selectedIndex = Math.max(selectedIndex - 1, 0);
//    updateSelection();
//  } else if (e.key === "Home") {
//    e.preventDefault();
//    selectedIndex = 0;
//    updateSelection();
//  } else if (e.key === "End") {
//    e.preventDefault();
//    selectedIndex = items.length - 1;
//    updateSelection();
//  } else if (e.key === "Enter") {
//    e.preventDefault();
//    const li = items[selectedIndex] as HTMLElement;
//    if (li?.dataset.dir === "true" && li.dataset.path) {
//      void render(li.dataset.path);
//    }
//  } else if (e.key === "Escape") {
//    e.preventDefault();
//    if (currentParent) void render(currentParent);
//  } else if (e.altKey && e.key === "ArrowUp") {
//    e.preventDefault();
//    if (currentParent) void render(currentParent);
//  }
//});

let startupDir = "";
let currentParent: string | null = null;
let currentPath = "";
console.log("test");
try {
  startupDir = await invoke<string>("get_startup_dir");
  console.log("启动目录：", startupDir);
} catch (err) {
  console.error("获取启动目录失败：", err);
}
void render(startupDir);
// 让第一项被选中
renderSplitterLabels();


function renderSplitterLabels() {
  const labels = document.querySelectorAll<HTMLElement>(".splitter-label");
  for (let i = 0; i < labels.length; i++) {
    const dataIndex = viewOffset + i;
    labels[i].textContent = allItems[dataIndex] ?? "";

    // 高亮
    if (i === selectedLabelIndex) {
      labels[i].classList.add("selected");
    } else {
      labels[i].classList.remove("selected");
    }
  }
}

function updateSelection() {
  const items = listEl.querySelectorAll("li");
  items.forEach((li, i) => {
    li.classList.toggle("selected", i === selectedIndex);
  });
  (items[selectedIndex] as HTMLElement | undefined)?.scrollIntoView({
    block: "nearest",
  });
}


function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]!));
}


async function render(path?: string | null) {
  try {
    const listing = await invoke<Listing>("list_dir", { path: path ?? null });
    currentParent = listing.parent;
    currentPath = listing.current;
    const labels = document.querySelectorAll<HTMLElement>(".splitter-label");
    for (let i = 0; i < labels.length; i++) {
      labels[i].textContent = listing.entries[i]?.name ?? "";
    }
    //pathEl.textContent = listing.current;
    //listEl.innerHTML = "";
    //for (const entry of listing.entries) {
    //  const li = document.createElement("li");
    //  li.dataset.path = entry.path;
    //  li.dataset.dir = String(entry.is_dir);
    //  li.innerHTML = `
    //    <span class="icon">${entry.is_dir ? "📁" : "📄"}</span>
    //    <span class="name">${escapeHtml(entry.name)}</span>
    //    <span class="size">${entry.is_dir ? "" : formatSize(entry.size)}</span>
    //  `;
    //  listEl.appendChild(li);
    //}
    //selectedIndex = 0;
    //updateSelection();
    //if (terminalReady && !syncingFromTerminal) {
    //  const escaped = listing.current.replace(/'/g, "''");
    //  await invoke("write_to_pty", { data: `cd '${escaped}'\r` });
    //}
  } catch (e) {
    console.error(`读取目录失败（请求路径: ${path ?? "(null)"}）:`, e);
    alert(`读取目录失败：${e}\n请求路径：${path ?? "(null)"}`);
  }
}


// const term = new Terminal({
//  fontFamily: "Consolas, monospace",
//  fontSize: 13,
//  theme: { background: "#191919", foreground: "#ddd" },
//  cursorBlink: true,
//  allowTransparency: true,
//});

//const fit = new FitAddon();
//term.loadAddon(fit);
//term.open(document.getElementById("terminal")!);
//term.attachCustomKeyEventHandler((e) => {
  // 只处理纯 F1 按键
  //if (e.type === "keydown" && e.key === "F1" && !e.ctrlKey && !e.altKey && !e.shiftKey) {
    // 1. 显式阻止默认行为和事件冒泡
   // e.preventDefault();
  //  e.stopPropagation();

    // 2. 将焦点切回文件列表
  //  listEl.focus();

    // 3. 返回 false，告诉 xterm 不要处理这个按键
 //  return false; 
 // }
  // 对于其他按键，返回 true，让 xterm 正常处理
 // return true;
//});

//try {
//  term.loadAddon(new WebglAddon());
//} catch (e) {
//  console.warn("WebGL 不可用，回退默认渲染器", e);
//}

async function fitTerminal() {
  fit.fit();
  await invoke("resize_pty", { rows: term.rows, cols: term.cols });
}

//term.onData((data) => void invoke("write_to_pty", { data }));

async function initTerminal() {
  await listen<string>("pty-output", (ev) => term.write(ev.payload));
  term.onTitleChange((title) => {
    const cleaned = title.trim();
    // 只处理 Windows 绝对路径格式（D:\... / C:\...）
    if (!/^[A-Za-z]:\\/.test(title)) return;
    if (/\.(exe|dll|com|bat|cmd|ps1|msi|sys|scr|cpl)$/i.test(cleaned)) return;
    // 路径没变就不重复渲染
    if (title === currentPath) return;

    syncingFromTerminal = true;
    void render(title).finally(() => {
      syncingFromTerminal = false;
    });
  });
  // cwd 传 null 用进程当前目录；想让终端落在文件管理器当前路径，
  // 把下面的 null 换成 currentPath 即可
  await invoke("create_shell", { cwd: startupDir });
  terminalReady = true;
  await fitTerminal();
  listEl.focus();
}

//window.addEventListener("resize", () => void fitTerminal());
//void initTerminal();

//window.addEventListener("keydown", (e) => {
//  if (e.key === "F1") {
//    e.preventDefault();
//    if (document.activeElement === listEl) {
//      term.focus();
//    } else {
//      listEl.focus();
 //   }
//  }
//});
