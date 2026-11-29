# ever-survey

エアコン清掃 独立準備講座の「講座の感想アンケート」（GitHub Pages）。

## しくみ
- 画面：`index.html`。送り先と合言葉は `config.js`（`RECEIVER_URL`・`SURVEY_KEY`）
- 送り先は **事前アンケート（ever-prep）と同じ受け口GAS**。`type=survey` を付けて送るので、受け口の中で振り分けられる
  - ever-prep は `type=prep`、こちらは `type=survey`
  - 受け口のURLを変えるときは、ever-prep と ever-survey の両方の `config.js` をそろえる
- 送る項目のキー名は `index.html` の送信部分にまとめて書いてある。項目を足す・変えるときは受け口GAS側もそろえる
- 答えはこのリポジトリには置かない（公開リポジトリのため）

## 送れたかの確かめ方（send.js）
- 受け口の返事を読んで、`{"ok":true}` のときだけ「ありがとうございました」を出す。通信できない・`ok:false`・エラーのときは「もう一度送ってください」と出す
- 受け口が `ok` の入った JSON を返さない古い版でも、HTTP 200 でエラーページでなければ成功とみなす（新旧どちらの受け口でも動く）
- 受け口GASの `type=survey` の受け取りは、最後に `{"ok":true}`（失敗なら `{"ok":false}`）の JSON を返すようにしておく：
  `ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON)`
- `send.js` は ever-prep と同じもの。直すときは両方そろえる

## テスト
```
node --test test/            # 偽の返事で判定を確かめる（本番には送らない）
ONLINE=1 node --test test/   # わざと間違えた送り先で、失敗になることも確かめる
```
