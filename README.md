# 電子寵物金仔同花仔（GitHub 版）

同一隻金仔，同一隻花仔。朋友開同一個網站連結，入名同共同密碼，就可以一齊餵蟹、玩紙球同老鼠、摸花仔、剷屎、帶金仔睇醫生。邊個做過乜，大家都睇到，因為大家玩緊嘅係**同一隻**，唔係各人一部機一隻。

點解唔使另外整後台：網站本身放喺 GitHub Pages，金仔嘅狀態（飽唔飽、開唔開心、砂盤有冇屎、邊個嚟探過）存喺同一個 repo 嘅 `pet-state` branch 入面嘅 `state.json`。每次有人互動，網站就會將新狀態寫返入嗰個檔案。狀態寫喺另一個 branch，係為咗唔好每次玩都觸發網站重新部署。

> 留意：呢隻係 GitHub 版嘅金仔，同 Muse 入面嗰隻係**分開兩隻**，狀態唔會互通。Muse 嗰隻照舊喺 Muse 度玩；呢隻係畀無 Muse 嘅朋友用連結一齊玩。

## 開電腦跟住做（清單）

成件事主人做一次就得，之後朋友開連結入名同共同密碼就玩得：

- [ ] GitHub 整一個 **Public** repo（例如 `kam-chai-pet`）
- [ ] 將解壓出嚟嘅所有檔案同 `assets` 資料夾上載去 `main`
- [ ] 整 `pet-state` branch（入面要有 `state.json`，金仔嘅記憶）
- [ ] 整一條 fine-grained token：只限呢個 repo、只開 Contents 讀寫、有到期日
- [ ] 喺自己部電腦開 `setup.html`，生成 `config.js` 再上載去 `main`
- [ ] 開 GitHub Pages（`main` / root），等一兩分鐘
- [ ] 私下將網站連結同共同密碼分開畀朋友（密碼唔好公開貼）
- [ ] （想放手機主畫面）iPhone 用 Safari 開網站 → 分享 → 加入主畫面

下面每一步都有詳細講法。唔使整後台，唔使朋友有 Muse 或者 GitHub 帳戶。

## 玩法規則

- 金仔好為食，最鍾意蟹；肚餓會反肚討食，寂寞會擔住兩隻勾織老鼠叫。
- 花仔好安靜，鍾意討摸摸，耳仔係**企直**嘅，唔係垂耳兔。摸佢個頭佢會合眼融化；金仔有時輕拍佢個頭，有時舔佢個頭梳毛。
- 食完會去砂盤大小便，留低屎尿要人剷；唔剷衛生同心情會跌。
- 肚仔去到 80 會警告好脹，去到 90 再餵就會病，要帶佢睇醫生食藥先好得返。
- **8 小時無任何人嚟探佢，金仔就會走佬**，花仔會靜靜等佢返嚟。要有人捉返佢入屋先玩得返。朋友嚟探過都計數，唔一定要主人。
- 精力永遠唔會鎖住你餵嘢同玩，俾親佢嘅嘢佢都會真係食、真係玩；但眼瞓住玩心情幾乎唔升、健康會跌，攰到爆（精力低過 20）仲玩，心情同健康一齊跌，要瞓覺先回得返。食嘢唔回精力，瞓覺先回。
- 數值會郁：食飽約 4 小時再肚餓反肚、約 3 小時悶到想玩、醒住約 6 小時眼瞓。又餓又眼瞓會一齊講明，先食，食飽即刻眼瞓。平時無需要就靜靜眨眼挨住花仔，有需要先轉畫面，唔會輪住播情景。
- 肚餓餵一次蟹只係變滿足，唔會即刻肚脹到遮住其他狀態。

## 設定步驟（主人做一次就得）

### 第 1 步：整一個 GitHub repo

1. 登入 GitHub，撳右上角「+」→「New repository」。
2. Repository name 隨意，例如 `kam-chai-pet`。
3. 揀 **Public**（免費 GitHub Pages 要公開 repo 先用到；公開嘅安全考慮睇下面一節）。
4. 撳「Create repository」。

### 第 2 步：上載網站檔案去 main branch

1. 解壓呢個檔案包。
2. 喺 repo 頁面撳「Add file」→「Upload files」。
3. 將解壓出嚟嘅**所有檔案同 `assets` 資料夾**拖入去（包括 `index.html`、`app.js`、`pet-core.js`、`style.css`、`config.js`、`setup.html`、`state.json`、`README.md` 同成個 `assets`）。
4. 撳「Commit changes」。

### 第 3 步：整 pet-state branch（金仔嘅記憶）

1. 喺 repo 頁面左上角 branch 下拉選單（寫住 `main` 嗰個），打 `pet-state`。
2. 撳「Create branch: pet-state from 'main'」。
3. 咁 `pet-state` branch 入面已經有 `state.json`，嗰個就係金仔嘅記憶。之後所有狀態更新只會寫入呢個 branch，唔會搞到網站重新部署。
4. `main` branch 入面嗰份 `state.json` 只係範本，唔使理佢，唔好手動改。

### 第 4 步：整一條只限呢個 repo 嘅 token

1. 撳 GitHub 右上角你個頭像 →「Settings」→ 左邊最底「Developer settings」→「Personal access tokens」→「Fine-grained tokens」→「Generate new token」。
2. Token name 隨意，例如 `kam-chai-pet`。Expiration（到期日）揀一個日子，例如 90 日後；到期之後要續期（下面有講）。
3. Repository access 揀「Only select repositories」，只揀你啱啱整嗰個 repo。
4. Permissions → Repository permissions → **Contents** 揀「Read and write」。其他權限全部唔好開。
5. 撳「Generate token」，即刻複製條 token（`github_pat_` 開頭）。**呢條 token 只會顯示一次**，唔好貼去任何聊天或者截圖，唔好畀朋友——朋友唔需要 token。

### 第 5 步：用 setup.html 生成 config.js

1. 喺你自己部電腦（或者手機）開解壓檔案入面嘅 `setup.html`（直接撳個檔案開，唔使上網）。
2. 打 GitHub 用戶名、repo 名、貼上啱啱複製嘅 token，再諗一個**共同密碼**：至少 16 個字，用一句長句子最好，唔好用你其他帳戶嘅密碼。
3. 撳「加密並下載 config.js」。Token 同密碼只會喺你個瀏覽器入面加密，唔會傳去任何地方。下載返嚟嘅 `config.js` 入面只有加密咗嘅 token，唔會有明文 token，唔會有密碼。
4. （可選）撳「檢查 token」確認讀到 `pet-state` 嘅 `state.json`。

### 第 6 步：上載 config.js，開 GitHub Pages

1. 返去 repo 嘅 `main` branch，「Add file」→「Upload files」，上載啱啱生成嘅 `config.js`，取代範本嗰個，Commit。
2. Repo 上面「Settings」→ 左邊「Pages」→ Build and deployment：Source 揀「Deploy from a branch」，Branch 揀 `main` 同 `/(root)`，撳「Save」。
3. 等一兩分鐘，網站會喺 `https://<你個GitHub用戶名>.github.io/<repo名>/` 出現。

### 第 7 步：畀朋友玩

- 將**網站連結**同**共同密碼**分開私下畀朋友（例如連結貼群組，密碼私訊講）。唔好將密碼公開貼出嚟。
- 朋友開連結，入自己個名（用暱稱就得，唔好用全名或者個人資料）同共同密碼，就入到嚟。
- 主人自己都一樣要入名同密碼，唔使另外登入 GitHub 先玩到。
- 畫面右上角會顯示同步狀態：「同步緊…」／「已同步，大家都睇到」／「同步失敗再試」。網站每 20 秒同返嚟畫面嗰陣會自動同步，朋友做咗乜，你好快會睇到。

## 安全考慮（重要，設定之前睇一次）

呢個設計用 GitHub 本身做記憶，唔使另外整後台，代價係要明白下面幾點：

- **Repo 係公開嘅**：任何人都可以睇到網站程式碼、加密咗嘅 token、金仔嘅狀態，同埋邊個朋友（暱稱）幾時做過乜。所以朋友名用暱稱就得，唔好打全名、電話或者其他個人資料。
- **加密咗嘅 token 可以俾人拎去慢慢估密碼**：檔案公開，攻擊者可以喺自己部機不停試密碼，唔受網站限制。所以共同密碼一定要**長**（至少 16 個字，長句子最好）而且**唔好同其他帳戶共用**。密碼夠長，估到嘅機會就極低。
- **有密碼嘅人，技術上可以拎到條 token**：密碼嘅作用係解密 token；識少少技術嘅朋友可以喺自己瀏覽器入面拎返條 token 出嚟，改或者刪呢個 repo 入面嘅檔案。所以密碼只好畀信得過嘅朋友，唔好公開派。
- **Token 權限要收得最窄**：只用 fine-grained token、只揀呢一個 repo、只開 Contents 讀寫、要 set 到期日。咁就算 token 漏咗，受影響嘅最多係呢一個寵物 repo，唔會影響你其他 repo 或者帳戶。
- **密碼或者 token 漏咗點算**：第一時間去 GitHub「Settings」→「Developer settings」→「Fine-grained tokens」將條 token **Revoke（撤銷）**，咁舊密碼即刻無用。之後整一條新 token，用 setup.html 用新共同密碼重新生成 config.js 上載，再將新密碼私下畀朋友。
- **唔好喺聊天或者截圖分享 token 同密碼**：Token 永遠唔需要畀任何人；密碼只私下畀朋友，唔好同連結一齊公開貼。
- **開 GitHub 雙重驗證（2FA）**：你個 GitHub 帳戶係成件事嘅大門，開咗 2FA 安全好多。
- **冷卻時間係喺瀏覽器計嘅**：有密碼嘅人如果特登搞事，可以繞過冷卻狂餵金仔。呢個係寵物遊戲，接受呢個程度；真係俾人搞亂咗狀態，可以喺 GitHub 嘅 commit 歷史將 `state.json` 還原返之前嘅版本。
- **Token 到期會停同步**：到期之後網站會顯示同步失敗，金仔唔會唔見，狀態仲喺 GitHub。整一條新 token，用 setup.html 用返同一個（或者新）共同密碼生成新 config.js 上載就得，朋友唔使做任何嘢（除非你順便換密碼）。
- **呢個檔案包本身**：唔載入任何外部 script、唔追蹤用戶；token 只留喺瀏覽器記憶體，唔會寫入 localStorage；密碼唔會儲存，入完即刻清除。瀏覽器只會記住你個暱稱方便下次入。

## 常見問題

- **開網站話「未設定好」**：config.js 仲係範本。跟第 5、6 步生成正式 config.js 上載去 main。
- **入密碼話唔啱**：共同密碼打錯，或者主人換咗密碼。問返主人攞正確密碼。
- **同步失敗（HTTP 401／403）**：多數係 token 到期或者俾人撤銷咗。主人跟上面「Token 到期」嗰段續期。
- **同步失敗（搵唔到 state.json）**：pet-state branch 未整，或者入面無 state.json。跟第 3 步檢查。
- **朋友做咗嘢我睇唔到**：等 20 秒自動同步，或者撳「即刻同步最新狀態」。
- **金仔走佬咗**：8 小時無人探佢就會咁。撳「捉返金仔入屋」就得，花仔一直靜靜等佢返嚟。
- **想重新開始養過**：用 setup.html 下載全新 state.json，上載去 pet-state branch 覆蓋。留意之前嘅紀錄會無晒。

## 檔案一覽

- `index.html`、`style.css`、`app.js`：網站畫面同互動。
- `pet-core.js`：金仔邏輯（衰減、互動、病、走佬）、密碼加密、GitHub 讀寫。
- `config.js`：設定範本，要用 setup.html 生成正式版取代。唔好喺入面打明文 token。
- `setup.html`：主人喺自己部機開嘅設定工具，生成 config.js。
- `state.json`：金仔狀態範本，正式嗰份喺 pet-state branch。
- `assets/`：金仔同花仔嘅片段、圖片同道具（花仔係直耳版）。
- `manifest.webmanifest`、`icon-192.png`、`icon-512.png`：放上手機主畫面用嘅圖示同設定。
- `README.md`：呢份說明。
