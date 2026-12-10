#!/usr/bin/env node
// Copy the plugin into Cursor's local plugin folder (a real copy: Cursor skips symlinks that point elsewhere).
// Usage: node scripts/install-cursor.mjs [--dry-run] [--uninstall]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const name = "agent-forge";
const source = path.join(root, "plugins", name);
const target = path.join(os.homedir(), ".cursor", "plugins", "local", name);
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

const isOurs = (dir) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, ".cursor-plugin", "plugin.json"), "utf8")).name === name;
  } catch {
    return false;
  }
};

const countFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce(
    (total, entry) => total + (entry.isDirectory() ? countFiles(path.join(dir, entry.name)) : 1),
    0,
  );

const installed = fs.existsSync(target);

if (args.includes("--uninstall")) {
  if (!installed) {
    console.log(`没有安装：${target}`);
  } else if (!isOurs(target)) {
    console.error(`目标目录存在，但不是本插件，拒绝删除：${target}`);
    process.exit(1);
  } else if (dryRun) {
    console.log(`会删除：${target}`);
  } else {
    fs.rmSync(target, { recursive: true, force: true });
    console.log(`已删除：${target}`);
  }
  process.exit(0);
}

if (!isOurs(source)) {
  console.error(`找不到插件源码，或清单名字不是 ${name}：${source}`);
  process.exit(1);
}

if (installed && !isOurs(target)) {
  console.error(`目标目录已存在，但里面不是本插件，拒绝覆盖：${target}`);
  process.exit(1);
}

if (dryRun) {
  console.log(`${installed ? "会替换现有安装" : "会新安装"}：${countFiles(source)} 个文件\n  从 ${source}\n  到 ${target}`);
  process.exit(0);
}

if (installed) fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(source, target, { recursive: true });
console.log(`${installed ? "已更新" : "已安装"} ${name}：${countFiles(target)} 个文件 → ${target}`);
console.log(`
接下来：
  1. 重启 Cursor，或执行“Developer: Reload Window”。
  2. 打开 Customize，确认出现两个技能（kickoff、agent-doc）和三个子 agent（forge-scout、forge-spiker、forge-judge）。
     如果没有出现，检查 Cursor 是否允许导入本地插件。
  3. 在对话里输入 /kickoff <需求> 试用。`);
