# Sky Scouts 飛行探險隊

用平板搖桿駕駛飛機閃過障礙，依序穿過字母，練習 32 個 ESL 單字。可切換英文、中文與雙語提示，重聽英文發音。

## 開始玩

下載此專案後，用瀏覽器開啟 `Sky-Scouts.html` 即可離線遊玩。在首頁選「開始飛行」，第一次從 **decide** 起飛。

## 在本機執行

在專案目錄執行下列指令，再用瀏覽器開啟 <http://localhost:8000>。

```sh
python3 -m http.server 8000
```

`index.html` 是網頁入口，`words.js` 定義教材，`simulator.js` 與 `flight-stick.js` 處理飛行與搖桿操作。Three.js 的授權聲明收錄於 `vendor/three.LICENSE`。
