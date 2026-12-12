# 露鸣之森开发指南

## 本地运行与验收

- 使用 Node.js 24，无需安装依赖。在项目根目录执行 `node server.mjs`，访问 http://127.0.0.1:8765/ 。端口可通过环境变量 DEWDROP_PORT 调整。
- 执行 `node tools/test.mjs` 运行回归测试。单个测试可以直接运行，例如 `node tests/duel.mjs`。另有耗时的 `node tests/balance.mjs` 用于武器平衡模拟。
- 调整地图生成后运行 `node tools/spawn-report.mjs`，对照 docs/生成概率.csv。抽样值和设定值有自然偏差。
- 涉及画面或交互时，检查桌面及手机、平板横屏，验证开始、暂停、升级选择和触屏操作。测试存档使用独立浏览器配置。

## 修改入口

| 功能 | 主要文件 |
|---|---|
| 菜单、输入与游戏入口 | index.html、src/main.js、src/ui/ |
| 地图、角色、敌人、技能配置 | src/data/ |
| 地图生成、异步加载与建筑 | src/engine/terrain.js、world.js、expeditions.js |
| 战斗循环与首领 | src/engine/run.js、boss-combat.js、duel.js |
| 动画与渲染 | src/engine/render.js、boss-frames.js、segments.js |
| 素材映射与源文件 | src/data/art.js、assets/ |

## 当前设计约定

- 挑战模式不能跨图。无尽模式按生存时间排名。旅舍从外观无法得知事件。
- 出生区无补给箱。其他区块补给箱 1.2%，可进入建筑合计 0.4%，两者互斥。
- 阶段首领战为单挑。保持围栏碰撞、清场、分阶段技能预警和战后恢复。独立王宫另有规则。
- 保持横屏触控和低性能设备适配，避免特效遮挡预警。试玩版敌人采用程序化三维模型和骨段关节。地形候选率 15%，相邻八格互斥。
- 沿用中文界面和注释。保持存档兼容，修改平衡数据时同步相关测试及说明。

