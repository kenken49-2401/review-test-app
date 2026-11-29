# 一問一答クイズ

スマートフォン向けの学習クイズです。問題ページと成績ページで教科を切り替えられます。

- 英語は、提供された119枚の写真に写っている全50セクションの2,236問を、教材の問題番号順に収録しています。同じページが複数枚に写っている場合も、各問題は1回だけ出題されます。
- 化学は、2015〜2020年度の大学入試センター試験「化学」の本試験を収録しています。記述の正誤を問う設問など57題から、選択肢を一つずつ判断できる271問に再構成しました。年度は新しい順に並び、各問に解説と元の問題冊子へのリンクがあります。 [大学入試センターの過去問ページ](https://www.dnc.ac.jp/kyotsu/kako_shiken_jouhou/kako_centershiken_jouhou/) · [問題冊子の掲載元](https://sukyojuku.com/chemistry/)

セクションを選ぶと、選択式の問題に順番に回答できます。成績ページでは問題別とセクション別の正答率を確認でき、問題ページでは低正答率や誤答履歴で練習対象を絞り込めます。成績は利用中のブラウザのローカルストレージに保存されます。

GitHub Pages は `main` ブランチのルートを配信します。ローカルでは `python3 -m http.server 8000` を実行して確認できます。

問題データは教科別で、英語は `questions.json`、化学は `chemistry.json` にあります。教科を追加するには、同じ `sections` 形式の JSON を用意し、`app.js` の `subjectBanks` に教科 ID、表示名、URL を登録します。`answer` は選択肢の先頭を 0 とした番号です。問題 ID は教科間で重複しないようにし、GitHub 同期の対象 ID は `s` で始めてください。成績を引き継ぐには既存の問題 ID を維持してください。

全問の問題文と選択肢をテキストで表示します。写真から文字にした問題は、練習画面の「原文の写真を確認」から `question-pages/` の加工画像を開いて拡大できます。

全50セクションの解説は `explanations.json` に問題IDをキーとして保存します。`words` は語句の意味、`translation` は文の和訳、`reasons` は選択肢順の理由です。穴埋め問題では、各選択肢を入れた英文と、英文として読める場合の和訳を `alternatives` に入れます。文法・語法・文脈に沿って問題ごとに解説し、問題文や登録済みの解答に確認事項がある場合は `review` に記録します。`analysisChoice` は、解説で導いた答えが登録済みの解答と異なる場合の選択肢番号です。

学習状況のカードと進捗表示は、`anki-synchronizer` の Study Atlas と Anki Atlas を参考にしています。問題一覧の下部から両アプリを開けます。 [anki-synchronizer](https://github.com/kenken49-2401/anki-synchronizer)

成績画面の「GitHub同期」で、このリポジトリの Contents に読み書き権限を持つ fine-grained トークンと成績の復号キーを入力すると、練習がセクションの末尾に達した時点で同期します。接続時に他の端末の成績を取り込みます。接続情報はブラウザのセッションに保存します。成績は `study-history` ブランチの `history.json` に AES-GCM で暗号化して保存します。

## 旧版の自動解説で利用した資料

- 英文の和訳には NLLB-200 distilled 600M を使用しました。 [モデル情報](https://huggingface.co/facebook/nllb-200-distilled-600M)
- 語義の確認には Open Multilingual Wordnet の Japanese WordNet を使用しました。 [資料](https://omwn.org/omw1.html)

```text
+Copyright: 2009, 2010 NICT

Japanese WordNet

This software and database is being provided to you, the LICENSEE, by
the National Institute of Information and Communications Technology
under the following license.  By obtaining, using and/or copying this
software and database, you agree that you have read, understood, and
will comply with these terms and conditions:

  Permission to use, copy, modify and distribute this software and
  database and its documentation for any purpose and without fee or
  royalty is hereby granted, provided that you agree to comply with
  the following copyright notice and statements, including the
  disclaimer, and that the same appear on ALL copies of the software,
  database and documentation, including modifications that you make
  for internal use or for distribution.

Japanese WordNet Copyright 2009 by the National Institute of
Information and Communications Technology (NICT).  All rights
reserved.

THIS SOFTWARE AND DATABASE IS PROVIDED "AS IS" AND NICT MAKES NO
REPRESENTATIONS OR WARRANTIES, EXPRESS OR IMPLIED.  BY WAY OF EXAMPLE,
BUT NOT LIMITATION, NICT MAKES NO REPRESENTATIONS OR WARRANTIES OF
MERCHANTABILITY OR FITNESS FOR ANY PARTICULAR PURPOSE OR THAT THE USE
OF THE LICENSED SOFTWARE, DATABASE OR DOCUMENTATION WILL NOT INFRINGE
ANY THIRD PARTY PATENTS, COPYRIGHTS, TRADEMARKS OR OTHER RIGHTS.

The name of the National Institute of Information and Communications
Technology may not be used in advertising or publicity pertaining to
distribution of the software and/or database.  Title to copyright in
this software, database and any associated documentation shall at all
times remain with National Institute of Information and Communications
Technology and LICENSEE agrees to preserve same.
```
