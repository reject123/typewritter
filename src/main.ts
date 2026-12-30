import { invoke } from "@tauri-apps/api/core";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebglAddon } from "@xterm/addon-webgl";
import { listen } from "@tauri-apps/api/event";
import "@xterm/xterm/css/xterm.css";
import {placeViewPort } from './slide.ts';

interface EntryInfo {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
}
const window_size = 8;
let window_left = 0;
let window_right = window_left + window_size - 1;
interface Listing {
  current: string;
  parent: string | null;
  entries: EntryInfo[];
}
//const pathEl = document.getElementById("path")!;
//const listEl = document.getElementById("list")!;
let itemIndex = 0;
let selectedIndex = 0;
let size = 0;
const img = document.querySelector('.test_gear_img');
let imgx = 0;
let imgy = 20;
const step = 148;
let startupDir = "";
let currentParent: string | null = null;
let currentPath = "";
let keyHoldTimer: ReturnType<typeof setTimeout> | null = null;
const HOLD_INTERVAL = 500; // 长按之后每一步间隔，单位 ms，调大就更慢
let isHolding = false;
//console.log("height = " + window.innerHeight);
// 视窗的top和bottom
let gui_left = 0;
let gui_right = window.innerHeight;
//const p1 = 1100;
//const p2 = 1880;
const head = document.getElementById('head');
const body = document.getElementById('body');
const cmdInput = document.getElementById('cmd') as HTMLInputElement;
//const bg1 = "top.png";
//const bg2 = "joint.png";
//const bg1h = 1100;
//const bg2h = 1880;
//const width = 1602;
const gui_delta = 148;
// 在1440高下，window.innerHeight = 1377
//function placeViewPort(gui_left: number, gui_right: number){
//    if(gui_left<p1){
//        // 此时窗口的gui_left 一定位于 [0,p1)
//        // 窗口的gui_right 一定位于(p1,p1+p2)
//        // 则[gui_left,1100]用图片1的下面部分表示,对应窗口的[0,1100-gui_left]
//        // [1100,gui_right]用图片2的上面部分表示[1100-gui_left,gui_right-gui_left]
//       
//        // 设置head
//        console.log("less than p1");
//        head.style.width = `${width}px`;
//        head.style.height = `${p1-gui_left}px`;
//
//        head.style.backgroundImage = `url(${bg1})`;
//        head.style.backgroundSize = `${width}px ${bg1h}px`;
//        head.style.backgroundPosition = `0px ${-gui_left}px`;
//
//
//        // 设置body
//        body.style.width = `${width}px`;
//        body.style.height = `${gui_right-p1}px`;
//
//        body.style.backgroundImage = `url(${bg2})`;
//        body.style.backgroundSize = `${width}px ${bg2h}px`;
//        body.style.backgroundPosition = `0px 0px`;
//    }else{
//        let k = Math.floor((gui_left - p1) / p2);
//        let km = Math.floor((gui_left - p1) / p2);
//        if(k==km){
//            // 则此时[gui_left,gui_right]位于[p1+kp2,p1+(k+1)p2]之间
//            let dist = gui_left -(p1+k*p2);
//            // 把body隐藏,只设置head的图片
//            body.style.display = "none";
//            
//            // 设置head
//            head.style.width = `${width}px`;
//            head.style.height = `${gui_right-gui_left}px`;
//            head.style.backgroundImage = `url(${bg2})`;
//            head.style.backgroundSize = `${width}px ${bg2h}px`;
//            head.style.backgroundPosition = `0px ${-dist}px`;
//        }else{
//            // 测试窗口分为[gui_left,p1+k*p2]和[p1+k*p2,gui_right]
//            // 前者用bg2的后半部分表示，后者用bg2的前半部分表示
//            head.style.width = `${width}px`;
//            head.style.height = `${p1+k*p2-gui_left}px`;
//            head.style.backgroundImage = `url(${bg2})`;
//            head.style.backgroundSize = `${width}px ${bg2h}px`;
//            head.style.backgroundPosition = `0px ${-(p2-(p1+k*p2-gui_left))}px`;
//
//            //
//            body.style.width = `${width}px`;
//            body.style.height = `${gui_right-p1-k*p2}px`;
//            body.style.backgroundImage = `url(${bg2})`;
//            body.style.backgroundSize = `${width}px ${bg2h}px`;
//            body.style.backgroundPosition = `0px 0px`;
//        }
//    }
//}
placeViewPort(gui_left,gui_right);

function handleArrowUp() {
  if (itemIndex === window_left) {
    if (window_left !== 0) {
      window_left -= 1;
      window_right -= 1;
      itemIndex -= 1;

      gui_left -= gui_delta;
      gui_right -= gui_delta;
    }
  } else {
    itemIndex -= 1;
    selectedIndex -= 1;
    imgy -= step;
  }
  render(startupDir, window_left, window_right);
  img.style.transform = `scale(1) translate(${imgx}px, ${imgy}px)`;
  placeViewPort(gui_left,gui_right);
}

function handleArrowDown() {
  if (itemIndex === window_right) {
    if (window_right !== size - 1) {
      window_left += 1;
      window_right += 1;
      itemIndex += 1;

      gui_left += gui_delta;
      gui_right += gui_delta;
    }
  } else {
    itemIndex += 1;
    selectedIndex += 1;
    imgy += step;
  }
  render(startupDir, window_left, window_right);
  img.style.transform = `scale(1) translate(${imgx}px, ${imgy}px)`;
    placeViewPort(gui_left,gui_right);
}

document.addEventListener('keydown', (e) => {
  // 如果已经是按住状态，不立即响应，交给定时器
  if (isHolding) return;

  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

  isHolding = true;

  if (e.key === 'ArrowUp') {
    handleArrowUp();
  } else if (e.key === 'ArrowDown') {
    handleArrowDown();
  }

  // 开启长按步进定时器
  keyHoldTimer = setInterval(() => {
    if (e.key === 'ArrowUp') {
      handleArrowUp();
    } else if (e.key === 'ArrowDown') {
      handleArrowDown();
    }
  }, HOLD_INTERVAL);
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    isHolding = false;
    if (keyHoldTimer) {
      clearInterval(keyHoldTimer);
      keyHoldTimer = null;
    }
  }
});


cmdInput.addEventListener('keydown', async (e) => {
  // 只捕获回车
  if (e.key === 'Enter') {
    e.preventDefault(); // 阻止默认提交/换行
    const text = cmdInput.value.trim();
    if (!text) return;
    console.log('cmd = '+text);
    cmdInput.value = "";
    //try {
    //  // 发给后端，这里按你的接口改 url、method、body
    //  const res = await fetch('/api/run-cmd', {
    //    method: 'POST',
    //    headers: {
    //      'Content-Type': 'application/json'
    //    },
    //    body: JSON.stringify({ command: text })
    //  });
    //  const data = await res.json();
    //  console.log('后端返回：', data);
    //  // 可选：输入框清空
    //  cmdInput.value = '';
    //} catch (err) {
    //  console.error('命令发送失败', err);
    //}
  }
});

//document.addEventListener('keydown', (e) => {
//  if (e.key === 'ArrowUp') {
//      if(itemIndex == window_left){
//        if(window_left == 0){
//            
//        }else{
//            // window整体向上移动
//            // selectedIndex不变
//            // itemIndex - 1
//            window_left -= 1;
//            window_right -= 1;
//            itemIndex -= 1;
//        }
//      }else{
//        // 此时selectedIndex - 1;  
//        itemIndex -= 1;
//        selectedIndex -= 1;
//        imgy -= step;
//      }
//      console.log("itemIndex = ",itemIndex);
//      console.log("windowLeft = ",window_left);
//      console.log("windowRight = ",window_right);
//      console.log("selectIndex = ",selectedIndex);
//      // 渲染数据到Splitter中
//      render(startupDir,window_left,window_right);
//      // 控制chosen_gear的位置
//      img.style.transform = `scale(1) translate(${imgx}px, ${imgy}px)`;
//  }
//  if (e.key === 'ArrowDown') {
//      if(itemIndex == window_right){
//        if(window_right == size-1){
//            // 不变
//        }else{
//            // window整体向下移动
//            // selectedIndex不变
//            // itemIndex + 1
//           window_left += 1;
//            window_right += 1;
//            itemIndex += 1;
//        }  
//      }else{
//        // itemIndex 正常 + 1
//        itemIndex += 1;
//        selectedIndex += 1;
//        imgy+= step;
//      }
//      console.log("itemIndex = ",itemIndex);
//      console.log("windowLeft = ",window_left);
//      console.log("windowRight = ",window_right);
//      console.log("selectIndex = ",selectedIndex);
//      // 渲染数据到Splitter中
//      render(startupDir,window_left,window_right);
//      // 控制chosen_gear的位置
//      img.style.transform = `scale(1) translate(${imgx}px, ${imgy}px)`;
//  }
//  
//});


let listing: Listing | null = null;
console.log("test");
try {
  startupDir = await invoke<string>("get_startup_dir");
  listing = await invoke<Listing>("list_dir", { path: startupDir});
  currentParent = listing.parent;
  currentPath = listing.current;
  size = listing.entries.length;
  console.log("size =", size);
  console.log("启动目录：", startupDir);
} catch (err) {
  console.error("获取启动目录失败：", err);
}
void render(startupDir,window_left,window_right);


// 让第一项被选中
//renderSplitterLabels();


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


async function render(path?: string | null,left = 0, right?: number) {
  try {
    const labels = document.querySelectorAll<HTMLElement>(".splitter-label");
    let k = 0;
    for (let i = left; i <= right; i++) {
      labels[k].textContent = listing.entries[i]?.name ?? "";
      ++k;
    }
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


