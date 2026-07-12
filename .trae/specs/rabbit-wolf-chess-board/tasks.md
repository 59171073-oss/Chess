# Tasks
- [x] Task 1: 定义核心数据模型与类型
  - [x] SubTask 1.1: 创建 types.ts，定义 CellType / WolfType / Position / Wolf / BoardState 类型
  - [x] SubTask 1.2: 定义默认关卡配置（含 1 个 Rook 大灰狼的示例 BoardState）
- [x] Task 2: 实现火力范围计算函数
  - [x] SubTask 2.1: 实现 calculateAttackRange，覆盖滑动棋子（Rook / Bishop / Queen）方向滑动 + 阻挡逻辑
  - [x] SubTask 2.2: 实现 Knight L 形跳跃与 Pawn 斜前方攻击
  - [x] SubTask 2.3: 实现 computeDangerZone(wolves, boardSize) 计算多狼火力并集
  - [x] SubTask 2.4: 编写单元测试，覆盖中心 / 角落 / 边缘 / 阻挡场景
- [x] Task 3: 实现 5x5 棋盘 UI 组件
  - [x] SubTask 3.1: 渲染 5x5 网格，按 BoardState 映射格子内容
  - [x] SubTask 3.2: 小兔子 / 胡萝卜 / 大灰狼图标渲染（可用 emoji 或 SVG）
  - [x] SubTask 3.3: 危险区格子渲染半透明红色背景
- [x] Task 4: 实现小兔子拖拽移动逻辑
  - [x] SubTask 4.1: 实现拖拽，校验仅可移动到相邻 1 格（曼哈顿距离 = 1）
  - [x] SubTask 4.2: 拖入危险区触发回退动画并返回起点
  - [x] SubTask 4.3: 拖入胡萝卜触发胜利弹窗
  - [x] SubTask 4.4: 拖入空安全格则更新小兔子位置
- [x] Task 5: 集成与场景验证
  - [x] SubTask 5.1: 组装示例关卡（起点 / 终点 / 1 个 Rook），端到端验证拖拽通关
  - [x] SubTask 5.2: 验证多狼混合类型关卡的危险区合并

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 1
- Task 4 depends on Task 3
- Task 5 depends on Task 2, Task 4
