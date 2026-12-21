# 一問一答クイズ

スマートフォン向けの学習クイズです。問題ページと成績ページで教科を切り替えられます。

- 英語は、写真119枚の英単語教材2,236問と、東大英語 第4問Aの原題60問および類題70問を収録しています。原題は2011〜2020年度と2007・2008・2010年度です。出題画面内に問題冊子や掲載ページを表示し、年度ごとの指定に従って記号または語を解答します。類題は別の範囲から選べます。 [2011〜2020年度の問題冊子・解答](https://tanakake-t-english.com/東大過去問/東大問題pdf一覧)
- センター試験の化学は、2015〜2020年度の「化学」271問と、2006〜2014年度の旧課程「化学Ⅰ」158問を収録しています。本試験の選択肢を一つずつ判断する形式です。 [問題冊子の掲載元](https://sukyojuku.com/chemistry/)
- 東大化学は、2016〜2020年度の前期試験から37問を収録しています。元の正誤問題や、選択式で練習できる短い記述・計算問題を再構成し、各問に判定の理由を付けています。 [問題冊子の掲載元](https://toudainyuushi.com/786/)
- 東工大・東京科学大の化学は、2020〜2026年度の前期試験の正誤選択問題から229問を収録しています。選択肢を一つずつ判定する形式で、各問に解説と出典を付けています。2026年度は全8題の選択肢49問です。物質や候補構造を特定する必要がある13題では、その特定を先に練習し、続けて○×で判定します。2020〜2025年度は公開資料で確認できた範囲を収録し、解説をもとに再構成した問題は出典欄に表示しています。 [東京科学大の問題冊子](https://admissions.isct.ac.jp/ja/013/undergraduate/examination-questions)
- 数学は、2021〜2026年度の共通テスト追・再試験26冊と、2021年度の特例追試験4冊を収録しています。数学Ⅰ・Ⅱの単独科目、2025年度の旧課程科目、選択大問を含み、計1,467の採点単位があります。ア・イなどの解答欄に0〜9、負号、科目によっては英字を1つずつマークします。 [大学入試センターの過去問](https://www.dnc.ac.jp/kyotsu/kakomondai/) [特例追試験の掲載元](https://kyotsu.org/overview/)
- 物理は、2010〜2020年度のセンター試験の本試験12冊272問と、2012〜2020年度の追・再試験10冊229問を収録しています。2015年度は新課程「物理」と旧課程「物理Ⅰ」の両方を収録しています。問題冊子の図表・選択肢を表示し、複数欄をもつ設問はまとめて採点します。順不同の指定にも対応しています。アプリの正答率には全ての解答欄が合っている設問を正解として数えます。2010・2011年度の追・再試験は、公開の問題冊子と正答表を確認できていません。 [問題冊子・正答表の掲載元](https://jena-academy.com/kyotsu-kakomon/)
- 政治・経済は、2010〜2020年度のセンター試験本試験392問と、2012〜2020年度の追・再試験316問を収録しています。問題冊子の本文と図表を表示し、解答番号ごとに採点します。本試験には外部解説の要約と出典を掲載し、各年度の一部に短い原文引用を付けています。追・再試験には正答表へのリンクを付けています。2010・2011年度の追・再試験は、公開の問題冊子と正答表を確認できていません。 [問題冊子・正答表の掲載元](https://jena-academy.com/kyotsu-kakomon/)
- 公共は、2010〜2020年度のセンター試験「現代社会」本試験396問から、現行の「公共」の範囲に当たる302問を選定しています。公共的な判断の原理、法・政治参加、経済・労働・社会保障、国際社会、持続可能性を扱う問題を、図表や資料を使う設問も含めて収録しています。専門的な理論や細かな事項の暗記を主に問う設問は対象外です。 [文部科学省の学習指導要領解説](https://www.mext.go.jp/content/20211102-mxt_kyoiku02-100002620_04.pdf) [大学入試センターの問題作成方針](https://www.dnc.ac.jp/albums/abm.php?d=753&f=abm00005361.pdf)

公共・政治・経済の「共通テスト対策・一問一答（自作）」には、2026年12月5日作成の自作574問を追加しています。記述式・自己採点で、問題ごとに出典の有無、事後照合した関連設問、参考資料、未照合の候補を区別して表示します。2025・2026年度共通テストの出典・関連出題は掲載していません。作成時の個別原典は未記録で、全問の解答の独立検証は未実施です。

セクションを選ぶと、選択式の問題に順番に回答できます。成績ページでは問題別とセクション別の正答率を確認でき、問題ページでは低正答率や誤答履歴で練習対象を絞り込めます。正解後に付ける「要復習」マークは正答率に影響せず、「前回不正解・要復習」でまとめて練習できます。成績は利用中のブラウザのローカルストレージに保存されます。

GitHub Pages は `main` ブランチのルートを配信します。ローカルでは `python3 -m http.server 8000` を実行して確認できます。

## Anki

上部の「Anki」は同じ GitHub Pages サイトの Anki Atlas を開きます。Anki Atlas の閲覧パスワードでログインし、送信する場合は Atlas の「接続・設定」で、このリポジトリとは別に `anki-synchronizer` の回答送信を設定してください。クイズの回答は端末に暗号化して保存し、同期候補を確認して確定した分が AnkiWeb への定期処理に入ります。

この入口を公開する前に、連携する Anki Atlas のクイズ画面を公開してください。両サイトをローカルで確認する場合も、同じ HTTP サーバー上の兄弟ディレクトリ `/review-test-app/` と `/anki-synchronizer/` に配置します。

問題データは教科別で、英語は `questions.json`、化学は `chemistry.json`、物理は `physics.json`、数学は `mathematics.json`、政治・経済は `politics-economics.json`、公共は `public-studies.json` にあります。教科を追加するには、同じ `sections` 形式の JSON を用意し、`app.js` の `subjectBanks` に教科 ID、表示名、URL を登録します。`answer` は選択肢の先頭を 0 とした番号です。問題 ID は教科間で重複しないようにしてください。同期は特定の接頭辞を必要としません。成績を引き継ぐには既存の問題 ID を維持してください。

東大英語の原題は、問題画面にある出典の埋め込み表示から読めます。「原題を開く」で別タブにも表示できます。PDFが画面内で開かない場合は「ブラウザ表示に切り替える」でGoogleの閲覧画面を使えます。ほかの問題は問題文と選択肢をアプリで表示します。写真から文字にした問題は、練習画面の「原文の写真を確認」から `question-pages/` の加工画像を開いて拡大できます。

全50セクションの解説は `explanations.json` に問題IDをキーとして保存します。`words` は語句の意味、`translation` は文の和訳、`reasons` は選択肢順の理由です。穴埋め問題では、各選択肢を入れた英文と、英文として読める場合の和訳を `alternatives` に入れます。文法・語法・文脈に沿って問題ごとに解説し、問題文や登録済みの解答に確認事項がある場合は `review` に記録します。`analysisChoice` は、解説で導いた答えが登録済みの解答と異なる場合の選択肢番号です。

学習状況のカードと進捗表示は、`anki-synchronizer` の Study Atlas と Anki Atlas を参考にしています。問題一覧の下部から両アプリを開けます。 [anki-synchronizer](https://github.com/kenken49-2401/anki-synchronizer)

成績画面の「GitHub同期」で、このリポジトリの Contents に読み書き権限を持つ fine-grained トークンと成績の復号キーを入力すると、回答を端末に保存した後に順次同期します。別端末でも同じ復号キーで接続してください。「今すぐ同期」でも読み書きできます。各問題の成績・要復習と、過去の演習結果の詳細は別設定です。

接続は標準では現在のタブのみです。自分専用の端末で明示的に接続保存を選ぶと、次に開いたときも同期できます。同じブラウザープロファイルを使う人もこの接続を利用できるため、共有端末では選ばないでください。接続の解除は既存の成績を消しません。

成績は公開リポジトリの `study-history` ブランチの `history.json` に AES-GCM で暗号化して保存します。「成績 → 過去の演習結果」の同期を有効にした端末間では、既存の演習結果（解答・下書きを含む）も別の暗号化ファイルで共有されます。各端末の使用中のタブでオンにしてください。未完了の演習や AnkiWeb の同期は対象外です。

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
