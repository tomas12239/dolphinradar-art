# DolphinRadar Architecture & Conversion Decisions

## D01 · 2026-12-20 · Whop Dedicated Store + Live IG Deep Reports + Clarity & Conversion Funnel Overhaul
- **触发证据**：
  - Stage 1（30 天 GA4 + Supabase）：821 活跃用户 / 526 人输入账号（64.1% 强意图），但仅 ~20 人到达 `/pricing`（3.8%），0 付费；12-17 起连续 12 笔 Anyway 订单 100% 报 `403 HTTP_403`（`ORG26AZ9E8BLVRTFZ` 已封禁）；13 位 Google 用户 0 积分消耗。
  - Stage 2/3：站点未安装 Microsoft Clarity；搜 `@cristiano` 返回 `0% / +0 / -0` 且点 `Open Full Report` 被偷换成 `@wanderlust.maya` 且零付费入口；`/pricing` 首屏被假插画 `PageVisualBanner` 占满，手机端粉丝数溢出。
- **老板原话/授权**：*“你直接去弄一下，然后就是支付的情况下，你要用WHOP去收款去创建一个店铺去进行收款，然后你刚才改了所有的问题，你全部去改好”*
- **改动范围**（0 既有收录页 SEO 文案/TDK/H1 改动）：
  - 在 `ruijiehua@gmail.com` 下新建独立 Whop 店铺 `DolphinRadar`（`biz_oap5bPzX6k6HsA`，秒过 PixelForge LLC 认证），建齐 7 个 SKU（含 `$4.99` 一次性 Quick Pass + 6 个订阅档），接入 `/api/whop/checkout` + `/api/whop/webhook`（Standard Webhooks 原文 UTF-8 验签）+ 全局飞书订单机器人（`whop_accounts_configured: 13`），下线封禁的 Anyway。
  - 新建并接入 Microsoft Clarity（`zvxmbmimt0`）+ GA4 全链路漏斗事件（`analyze_submit` / `analyze_result` / `report_view` / `report_unlock_click` / `pricing_view` / `begin_checkout` / `checkout_error` / `purchase_confirmed`）。
  - 打通 GoAnyAPI 实时 IG Profile + Reels + Highlights + Supabase 历史快照增量 + 扣积分工作台（`/workspace` & `/api/workspace/scan`）+ `/sample-report?handle=<real>` 真实账号延续报告与锁屏解锁 CTA。
  - 移除 `/pricing` 首屏假插画，移动端置顶入门档，修好移动端 KPI 溢出与 `CheckoutButton` 同步防双击锁。
- **目标格子与预期**：
  - 建单成功率从 `0%`（403 全挂）恢复至 `100%` 真实跳转 `whop.com/checkout/ch_...`；
  - `输入账号 → 到定价/结账` 转化率从 `3.8%` 提升至 `> 12%`；
  - 跑通首单实付闭环并有 Clarity 录屏可供 72h 复盘。
- **复盘日期**：`2026-12-23`（+72h）与 `2026-12-27`（+7d）
- **之后（复盘结果）**：*(待 +72h / +7d 回填同口径 `audit_conversion_matrix.py` + Clarity 录屏数据)*

## D02 · 2026-12-20 · 方案 A 融合收口（Stripe Live 主通道 + Whop 备选 + 真实视觉媒体 + UUID 崩溃修复）
- **修复与融合项**（0 既有收录页 SEO 文案/TDK/H1/词密改动）：
  - **Stripe Live 主支付 + Whop 备选**：同步 `STRIPE_SECRET_KEY`（`acct_1U6B9FBGydxAAeow`，独立品牌抬头 `DolphinRadar` + Adaptive Pricing + `billing_address_collection=auto` 一屏直出 Apple Pay / Google Pay），彻底修好原 `$4.99` `quick_pass` 在 Whop 报 400 的线上故障，并保留独立 Whop 店铺（`biz_oap5bPzX6k6HsA`）作为所有订阅档的备选结账入口及 503 自动回退；
  - **修复 `/api/workspace/scan` 首次解锁 500 崩溃**：移除写入 PostgreSQL `uuid` 主键的非 UUID 字符串 `trk_*`，改由数据库 `gen_random_uuid()` 生成；
  - **补齐真实视觉与转化闭环**：首页搜索卡片 & 报告页接入 `/api/ig-media` 真实头像、Story Highlights 封面轮播与 Reels 缩略图；手机端增加分步加载进度条与结果自动滚动；锁屏报告直接推出 `$4.99` 单次尝鲜解锁 + 顶部站内直查输入框。
