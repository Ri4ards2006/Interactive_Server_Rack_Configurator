[English](README.md) | 简体中文

<div align="center">

# 🛠️ 交互式 19 英寸服务器机柜配置器与 DCIM 仿真引擎

**面向数据中心工程实践的浏览器端 3D 机柜设计沙箱与 DCIM 仿真平台——无需接触物理硬件，即可完成 EIA-310-D 标准机柜布局、三相配电核算、热力学气流仿真与 CI 合规校验。**

> 隶属 **rz-cloud.work** 生态 · 纯前端运行 + 无头 CLI · 零后端依赖 · 生产遥测只读安全

[![license: ISC](https://img.shields.io/badge/license-ISC-22d3ee.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](#-技术栈与架构设计)
[![Three.js · R3F v9](https://img.shields.io/badge/Three.js-R3F%20v9-000000.svg)](#-技术栈与架构设计)
[![Vite ESM](https://img.shields.io/badge/Vite-ESM-646cff.svg)](#-技术栈与架构设计)
[![Tailwind v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38bdf8.svg)](#-技术栈与架构设计)
[![Zustand v5](https://img.shields.io/badge/Zustand-v5-6366f1.svg)](#-技术栈与架构设计)
[![Vitest 2](https://img.shields.io/badge/Vitest-2.x-6e9f18.svg)](#3-运行自动化测试)
[![Version](https://img.shields.io/badge/version-v1.0.0-10b981.svg)](#-项目背景)

</div>

---

## ✨ 项目背景

在规划 42U 机柜时，单靠电子表格和厂商 PDF 规格书很难暴露真实部署中的工程隐患：4U 满载服务器叠放在 1U 交换机上方会产生怎样的重心风险、三相 PDU 负载不平衡度如何逼近断路器脱扣阈值、未加装盲板的空闲 U 位又会引发多严重的热空气回流。

**Interactive Server Rack Configurator v1.0.0** 将 3D CAD 可视化、电气工程计算、热力学气流建模、DCIM REST API 对接与 CI/CD 自动化合规检查整合在同一套 Web 原生工具中。前端应用完全在浏览器本地运行，同时提供可在 Node.js 环境下直接执行的无头 CLI 工具 `rack-lint`，便于接入流水线进行自动化门禁校验。

---

## 🎬 核心能力

| 模块 | 能力说明 |
|---|---|
| 🌐 **四视图渲染模式** | 支持在写实 **`3D PBR`**（HDR 环境反射、接触阴影）、工程蓝图 **`BLUEPRINT`**（平面着色、线框与 U1–U42 导轨刻度）、**`THERMAL HEATMAP`**（ASHRAE 进/排风温升热力图与羽流可视化）以及 **`2D NETWORK TOPOLOGY`**（Spine/Leaf/Compute 网络拓扑图，含 VLAN 与 IP 标注）之间即时切换。 |
| 📡 **Prometheus / Zabbix 实时遥测** | 支持通过 `/api/v1/query` 轮询真实指标，并内置基于物理模型的模拟数据流；动态驱动 3D 热力图更新，实时呈现 CPU 温度、风扇 RPM、功耗与网络吞吐。 |
| 🏢 **数据中心机房平面规划** | 提供 600×600 mm 架空地板网格与自动通风地板布置、带推拉端门的冷通道封闭系统，以及外围 CRAC/CRAH 精密空调热负荷平衡核算。 |
| 🧲 **多机柜并柜（Multi-Rack Baying）** | 支持多机柜并排布局（`Rack A`、`Rack B` 等），可随时增删、重命名和切换当前机柜，并以标准机柜中心距 $X = \text{bayIndex} \times 0.8\,\text{m}$ 支持跨机柜跳线布放。 |
| 🔌 **3D 线缆布放与物理校验** | 支持端口级交互跳线（`Cat6`、`Cat6A`、`OM4 Multimode Fiber`、`OS2 Single-mode Fiber`、`10G DAC`），内置 60 mm 前端应力释放段、重力悬链线垂度建模及最小弯曲半径实时告警。 |
| 💻 **L2 / L3 网络配置与 DCIM 字段** | 支持维护主机名、管理 IPv4/IPv6 与子网 CIDR、默认网关、端口速率（`1G`–`100G`）、管理状态（`UP`/`DOWN`）以及 IEEE 802.1Q Access / Trunk VLAN 标签。 |
| ⚡ **三相 PDU 电气仿真** | 实时计算各相 RMS 电流（$I = \frac{P}{V \cdot \cos\varphi}$）、IEEE/ANSI 三相不平衡率、NEC 80% 连续负载安全上限，并支持欧标（230V/400V）与美标（120V/208V）下的 A/B 双路供电故障切换演练。 |
| 🌡️ **ASHRAE 热力学与气流引擎** | 计算单机箱温升（$\Delta T = \frac{1.76 \times P}{\text{CFM}}$）与总风量需求，对未装盲板的空闲 U 位施加进风回流温升惩罚，并支持在 $15^\circ\text{C}–32^\circ\text{C}$ 范围内调节冷通道送风温度。 |
| 💾 **多格式数据中心导出** | 一键导出结构化 **BOM JSON**、符合 RFC-4180 的 **BOM CSV**、完整 3D 场景 **Binary GLTF (.GLB)** 以及可直接用于交付文档的 2D 矢量 **机柜立面图 SVG**。 |
| 🌐 **NetBox DCIM 双向同步** | 支持通过 REST API 与 NetBox DCIM 同步机柜立面、硬件资产与跳线清单，同时内置离线 Mock 演示模式以便本地无网验证。 |
| 🤖 **无头 CI 合规检查器（`rack-lint`）** | 独立命令行校验引擎及配套 GitHub Actions 流水线（[`.github/workflows/rack-compliance.yml`](.github/workflows/rack-compliance.yml)），覆盖物理碰撞、U 位越界、PDU 过载、线缆弯曲半径、热回流与重心倾覆风险检查。 |
| 🧊 **自定义 GLTF / GLB 厂商模型导入** | 支持拖拽导入厂商 `.glb`/`.gltf` 3D 模型，自动基于 `THREE.Box3` 计算包围盒并适配 EIA-310-D 19 英寸安装尺寸。 |
| ⏪ **撤销 / 重做历史栈** | 基于不可变快照实现的完整操作历史栈，支持 `Ctrl+Z` / `Ctrl+Y` 快速回退与重做。 |

---

## 🧱 技术栈与架构设计

| 分层 | 技术选型 | 选型考量 |
|---|---|---|
| **前端框架** | React 19 · TypeScript 7（Strict Mode） | 强类型约束硬件规格、电气/热力学参数与 DCIM 数据契约，编译期拦截字段漂移。 |
| **构建与样式** | Vite 8 · Tailwind CSS v4 | 极速 ESM 开发与打包流水线，零运行时样式开销。 |
| **3D 渲染引擎** | Three.js · `@react-three/fiber` v9 · `@react-three/drei` v10 | 基于 WebGL 场景图实现 PBR 材质、程序化跳线几何体与 HDR 环境光渲染。 |
| **状态管理** | Zustand v5 | 双 Store 读写分离：持久化 `useConfiguratorStore` 管理机柜拓扑，瞬态 `useDragStore` 独立承接 60 Hz 拖拽吸附更新，避免高频重渲染。 |
| **自动化测试** | Vitest 2.1 | 共 20 个测试套件、364 条单元与 CLI 端到端测试，覆盖空间不变量、配电、热力学、遥测、SVG 导出与合规检查规则。 |
| **CI 自动化** | Node.js CLI · GitHub Actions | 无需 WebGL 或浏览器 DOM，直接在 CI 节点完成机柜布局合规门禁校验。 |

如需深入了解双 Store 架构、60 Hz 拖拽交互流水线及渲染细节，可查阅 [ARCHITECTURE.md](ARCHITECTURE.md) 与 [README_CONFIGURATOR.md](README_CONFIGURATOR.md)。

---

## 🚀 快速开始

### 依赖环境
- **Node.js ≥ 20**（Vite 8 要求 Node 20 LTS 及以上版本）
- **npm ≥ 10**

### 1. 安装依赖并启动开发服务器
```bash
# 克隆仓库
git clone https://github.com/Ri4ards2006/Interactive_Server_Rack_Configurator.git
cd Interactive_Server_Rack_Configurator

# 安装依赖（国内网络环境可附加 --registry=https://registry.npmmirror.com 加速）
npm install

# 启动本地开发服务器（默认地址 http://localhost:5173）
npm run dev
```

### 2. 生产构建与本地预览
```bash
npm run build
npm run preview
```

### 3. 运行自动化测试
```bash
npm run test
# 使用 Vitest 运行 20 个测试套件，共 364 条单元与 CLI 测试
```

### 4. 运行无头 CLI 合规检查器（`rack-lint`）
```bash
# 查看命令用法与内置检查规则
npm run rack-lint -- --help

# 校验机柜布局 JSON 或导出的 BOM JSON 文件
node ./bin/rack-lint.js path/to/rack_layout.json
```

---

## 📐 数学不变量与合规规则

### EIA-310-D 标准安装尺寸
- $1\text{U} = 1.75\,\text{inches} = 0.04445\,\text{meters}$
- 标准机箱宽度：$17.717\,\text{inches} = 0.45\,\text{meters}$
- 导轨安装宽度：$19.0\,\text{inches} = 0.4826\,\text{meters}$
- 奇偶 U 高感知的垂直吸附中心坐标：
  $$y = \left(U_{\text{target}} - 1 + \frac{U_{\text{height}}}{2}\right) \times 0.04445\,\text{m}$$

### 三相 PDU 负载均衡
- 各相 RMS 电流：
  $$I_{\text{phase}} = \frac{P_{\text{phase}}}{V_{\text{phase}} \cdot \cos\varphi} \quad (\text{标称功率因数 } \cos\varphi = 0.95)$$
- IEEE 三相不平衡率：
  $$\%_{\text{imbalance}} = \frac{I_{\max} - I_{\text{avg}}}{I_{\text{avg}}} \times 100$$
- NEC 80% 连续负载安全阈值：$I_{\text{phase}} \le 0.80 \times I_{\text{breaker}}$

### ASHRAE 数据中心热力学模型
- 单机箱进排风温差：
  $$\Delta T = \frac{1.76 \times P_{\text{draw}}}{\text{CFM}} \quad (^\circ\text{C})$$
- 热空气回流惩罚：相邻未加装盲板的空闲 U 位会抬高进风温度，计算公式为 $T_{\text{inlet}} = T_{\text{ambient}} + \min(6.0, 1.5 \times \text{openSlots})$。

### 重心（CoG）倾覆稳定性检查
- 质量加权重心高度：
  $$Y_{\text{CoG}} = \frac{\sum m_i \cdot y_i}{\sum m_i}$$
- 当整体加权重心 $Y_{\text{CoG}} > 0.55 \times H_{\text{rack}}$，或将重型设备（`ups` / `jbod`）安装于 U24 以上槽位时，`rack-lint` 会触发 `WARN_TOP_HEAVY` 告警。

---

## 📄 许可证

本项目基于 [ISC License](LICENSE) 开源发布，隶属 **rz-cloud.work** 生态。
