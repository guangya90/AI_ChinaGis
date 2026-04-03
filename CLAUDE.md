# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

中国省份地图可视化工具 - 使用 ECharts 渲染中国地图，支持省份面积展示、随机着色、单独省份查看和批量截图功能。

## Commands

```bash
# 安装依赖
npm install

# 启动本地服务器 (默认端口8080)
npm start

# 运行自动截图脚本 (生成35张图片到screenshots目录)
npm run screenshot
```

## Architecture

### 核心文件

- **index.html** - 单页面应用，包含所有前端逻辑
  - 使用 ECharts 5.4.3 渲染地图
  - 从 `china_gis.json` 加载 GIS 坐标数据
  - 省份名称格式：完整名称（如"青海省"、"内蒙古自治区"）
  - 支持全国视图和单个省份视图切换

- **china_gis.json** - GIS 坐标数据
  - 格式：`[{ "fence_name": "青海省", "st_asgeojson": "{...}" }, ...]`
  - st_asgeojson 为 GeoJSON 格式的 MultiPolygon 坐标

- **screenshot.js** - Puppeteer 自动截图脚本
  - 生成全国 + 34省份共35张截图
  - 输出目录：`screenshots/`

### 数据流

1. 页面加载 → fetch `china_gis.json`
2. 解析 GeoJSON → 注册为 ECharts 地图
3. 用户交互 → 切换全国/省份视图
4. 截图 → 导出为 PNG

### 省份名称映射

GIS 数据中使用完整名称（如"新疆维吾尔自治区"），显示时使用简称（如"新疆"）。`provinceData` 数组中 `name` 字段对应 GIS 数据，`displayName` 对应显示名称。
