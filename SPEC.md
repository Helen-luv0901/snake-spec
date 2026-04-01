# Snake Game 規格書 (AI-friendly)

## 目標
建立一個在 30x30 格上運作的經典貪食蛇遊戲，支援方向鍵控制、食物生成、吃食物變長、自身碰撞死亡、重新開始與暫停/繼續功能。

## 運作流程 (每個 tick)
1. 讀取並應用 `nextDirection` 到 `direction`（避免反向）。
2. 計算新頭座標（含邊界包裹）。
3. 判斷是否會吃到食物（willEat）。
4. 檢查碰撞：若新頭與身體重疊（例外：若重疊的是尾端且本 tick 不吃食物，視為合法），則遊戲結束。
5. 若未死亡，將新頭加入 snake 前端；若沒有吃到食物則從尾端移除（pop）。
6. 更新分數、若吃到則重新生成食物並調整速度（必要時重設 interval）。
7. 重新繪製格子（清空 -> 繪製食物 -> 繪製蛇）。

## 資料結構
- `const GRID_SIZE = 30`：格子數。
- `let snake = [{x:number,y:number}, ...]`：陣列，頭為 `snake[0]`。
- `let direction = {x: -1|0|1, y: -1|0|1}`：當前移動方向。
- `let nextDirection`：下一個方向（由鍵盤事件設定，於下一 tick 生效）。
- `let food = {x:number,y:number}`：食物位置。
- `let score = 0`，`let speed = ms`，`let gameInterval`，`let isRunning`。

## 地圖繪製
- HTML: 以 `#gameBoard` 備 30x30 個 `.cell`，使用 `data-x` / `data-y` 屬性標記座標。
- CSS: `display: grid; grid-template-columns: repeat(30, 1fr);`，單格大小由容器寬高決定。
- 繪製: 每 tick 先移除所有 `.snake` / `.food` 類別，然後為 `food` 對應格子加 `.food`，為 `snake` 每段加 `.snake`。

## 鍵盤控制
- 使用箭頭鍵：`ArrowUp` / `ArrowDown` / `ArrowLeft` / `ArrowRight`（以 `e.key` 讀取）。
- 指令有效性：若輸入方向與目前方向相反（x 與 y 相加為 0），則忽略。否則設定 `nextDirection`。
- 方向在 `moveSnake()` 中套用，使輸入具有一致的時序性。

## 食物生成
- 隨機位置：`x = random(0, GRID_SIZE-1)`，`y = random(0, GRID_SIZE-1)`。
- 禁止生成在蛇身上：若隨機位置與 `snake` 任一 segment 重疊，重試直到找到空位。
- 在 `startGame()` 與每次吃到食物時呼叫生成。

## 吃到食物與長度變化
- 判定：新頭座標等於 `food` 座標視為吃到。
- 行為：分數 `score++`，食物重新生成；蛇在該 tick 不移除尾端（即長度 +1）；必要時降低 `speed`（加快遊戲）並重設 interval。

## 自身碰撞（死亡）
- 判定：新頭與 `snake` 的任一 segment 重疊即死亡，唯一例外為：重疊的是尾端且本 tick 不吃食物（即尾端會被 pop），視為合法步伐。
- 處理：停止 `gameInterval`、設 `isRunning=false`、顯示 Game Over（目前可用 `alert` 或替換成 modal）。

## 重新開始
- `Start` 按鈕呼叫 `startGame()`：重置 `snake`（起始長度 3）、`direction`、`nextDirection`、`food`、`score`、`speed`、`isRunning=true`，並啟動 interval。
- 亦會重置暫停按鈕顯示為 `Pause`。

## 暫停 / 繼續
- `Pause` 按鈕切換：若 interval 存在則 `clearInterval` 並將按鈕文字改為 `Resume`；若 interval 不存在則重設 interval 並改回 `Pause`。
- 注意：若遊戲尚未開始則按鈕無效（需以 `isRunning` 或 `gameInterval` 判斷）。

## 重要函式概觀 (介面與行為)
- `initBoard()`：建立 30x30 `.cell`，設定 `data-x`/`data-y`。
- `randomFood()`：回傳一個不與 `snake` 重疊的 `{x,y}`。
- `wrapPosition({x,y})`：處理邊界穿越回繞（wrap）。
- `moveSnake()`：將 `nextDirection` 複製給 `direction`，回傳新頭座標（未改變 `snake` 陣列）。
- `update()`：整合移動、碰撞、吃食物與長度變化邏輯。
- `draw()`：清除畫面並重新渲染 `food` 與 `snake`。
- `handleKey(e)`：將鍵盤輸入轉為 `nextDirection`（含反向檢查）。
- `startGame()`、`togglePause()`：控制遊戲 state 與 interval。

## 邊界情況與測試建議
- 測試移動到邊界是否正確包裹（從左出現到右）。
- 測試吃到食物後是否長度增加且新食物不在蛇身上。
- 測試剛好踏到尾端位置（在不吃食物情況）是否不會誤判死亡。
- 測試快速連續換方向是否仍保持不可反向的行為。 

## 檔案變動建議（專案中）
- `main.js`: 核心遊戲邏輯與輸入處理。
- `style.css`: Grid 與顏色樣式。
- `index.html`: UI 按鈕與分數顯示。

## 可選擴充（非必要）
- 改用 modal 或畫面內提示替代 `alert`。
- 增加 `WASD` 支援、暫停時顯示 overlay、加入音效、儲存最高分。

---

如需我把這份規格放入專案的 `README.md`、或將規格拆成更細的任務（含 PR 與測試），請告訴我下一步。