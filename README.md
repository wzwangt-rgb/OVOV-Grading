# OVOV 智能阅卷工作台 1.0.1 — Windows 安装包构建准备版

## 目标
最终用户只需安装 Windows `.exe`，不需要自行安装 Node.js。Node.js 仅用于开发/构建阶段。

## 当前实现
- Electron 桌面主程序
- 本地批次、学生、题目、规则数据
- 基础答案精确匹配计分、人工复核、CSV/JSON导出
- API Key 通过 Electron safeStorage 加密保存
- Windows NSIS 安装程序配置
- GitHub Actions Windows 构建工作流：`.github/workflows/windows-installer.yml`

## 生成 Windows 安装包
推荐在 GitHub 仓库中提交本项目，然后：
1. 打开 GitHub 仓库的 Actions。
2. 运行 `Build OVOV Windows Installer` 工作流（workflow_dispatch）。
3. 等待 Windows runner 完成 `npm install` 与 `npm run dist`。
4. 在该次运行的 Artifacts 下载 `OVOV-Windows-Installer`，其中包含 `OVOV-Setup-1.0.1.exe`。

也可以推送 `v1.0.1` 标签自动构建。

## 本机开发构建
Windows 10/11、Node.js 20+：
```powershell
npm install
npm start
npm run dist
```
用户安装生成的 `.exe` 后无需 Node.js。

## 功能边界
当前版本仍是本地阅卷 MVP，不具备自动PDF渲染/答题卡定位/双卡分割/批量OCR/红笔PDF叠加/WorkBuddy MCP。视觉接口的有效性取决于配置的模型确实支持图像输入；请勿把接口连通等同于阅卷准确率验证。基础自动计分只做规范化后精确匹配，主观题需人工判分。
