/*
 * 設定はこのファイル 1 か所だけ。差し替えるときはここだけを直す。
 * - 現場コード・部署コードは英数字と - だけ(名前やその略称をコードにしない)。
 * - 部署・現場は名前を書かず、コードだけを書く(名前との対応は非公開側で持つ)。
 * - 会社の一覧はデータファイル roster.js に分けてある(後の便で自動生成するため)。
 * - 受け口のメールアドレスはここに書かない(受付 = Google Apps Script の設定にだけある)。
 * - ここの現場はすべて受付のコード gas-intake/Code.js の SITES にあり、部署も同じにする。現場を足すときは受付が先・
 *   外すときはこのファイルが先(受付の方が多い時期がある。仕様 D38・D70)。
 */
(function (root) {
  'use strict';

  var PATROL_CONFIG = {
    // 件名の識別子と本文の書式の版(識別子の台帳に登録したもの)
    formId: 'PTRL-PHOTO',
    formVersion: 2,

    // 実施した人の立場(会社ごとに 1 つ選ぶ)。otherRole のときだけ氏名を、relatedRole(3 次以降の会社の人が
    // 2 次の会社を選んで送るとき)のときだけ自社の会社名・氏名を入力する。書式 v5 の一部で、app.js・受付・受け側の流れと
    // 同じ 4 つ・同じ順(仕様 job-20261110-001 D1・D6)
    roles: ['代表者', '安全衛生責任者', '関係協力業者', 'その他'],
    relatedRole: '関係協力業者',
    otherRole: 'その他',

    // 1 通で選べる「実施した会社」の数。false(この項目が無いときも)= 1 社だけ(丸いボタン)・true = 2 社以上も選べる(四角の印)。
    // 初期リリースは 1 社だけ。戻すときはここを true にする(送る文の書式と受付は変わらない。仕様 job-20261224-002)
    multipleCompanies: false,

    // 社員が「自分が実施」を選んだときの会社の文字(実在の社名ではない固定の文字。編成表からは取らない)。
    // roster.js に行のある現場には同じ文字の行が要る(会社を選ぶ欄には出さない。仕様 D52)。roster.js に行の無い現場
    // (受付から会社の一覧を受け取る現場)には要らない(仕様 job-20261102-001 D137)。main の roster.js は 0 行
    // (すべての現場が受付から受け取る。仕様 job-20261116-001 D3)
    ownCompany: '自社',
    // 画面に出す自社の名前(送る値と受け側の表は ownCompany のまま。仕様 D119)
    ownCompanyLabel: '大崎建設',

    // 社員の立場(最初の 2 択で「社員」を選んだ後に選ぶ)。token は自分の分を送るとき氏名の頭に付ける語で、
    // 本文の staff_role にもなる(空白を含まない短い語。仕様 D118)。token の組と並びは書式の一部で、app.js・受付・
    // 受け側の流れの式と同じ 5 つ・同じ順(変えるときは版を上げる。仕様 job-20261102-001 D134・「労務部」= 書式 v6・
    // job-20261119-002 D1・D3)。label は画面の名前だけなので変えてよい(job-20261217-002 = 見え方だけ「この現場担当部署」「役員」・token は今のまま)
    staffRoles: [
      { label: 'この現場担当部署', token: '担当・補助' },
      { label: '安全部', token: '安全部' },
      { label: '役員', token: '幹部' },
      { label: '労務部', token: '労務部' },
      { label: 'その他', token: 'その他' }
    ],

    // 受付(Google Apps Script の web app)の URL。User が設置したデプロイ「受付 v1」(2026-10-01)の URL。
    // 受付の更新は既存のデプロイの編集で行い、この URL を変えない(docs/patrol-intake/gas-setup-guide.md)
    endpoint: 'https://script.google.com/macros/s/AKfycbwk64H-ZWNE7nCq3-b7G77UYvHb28lk55fbvRk6qgTsi9bHtBQCKgJRiEbZciKEWuHM7A/exec',

    // 実施者の選択肢(会社)は別のデータファイル roster.js(現場ごと)

    // 現場コードと、その現場が属する部署コード
    sites: [
      { code: 'P-01', dept: 'B-1' },
      { code: 'P-02', dept: 'B-1' },
      { code: 'P-03', dept: 'B-2' },
      { code: 'P-04', dept: 'B-2' },
      { code: 'P-05', dept: 'B-1' },
      { code: 'P-06', dept: 'B-2' },
      { code: 'P-07', dept: 'B-1' },
      { code: 'P-08', dept: 'B-2' },
      { code: 'P-09', dept: 'B-4' },
      { code: 'P-10', dept: 'B-4' },
      { code: 'P-11', dept: 'B-5' },
      { code: 'P-12', dept: 'B-5' },
      { code: 'P-13', dept: 'B-6' },
      { code: 'P-14', dept: 'B-6' },
      { code: 'P-15', dept: 'B-3' },
      { code: 'P-16', dept: 'B-3' },
      { code: 'P-17', dept: 'B-6' },
      { code: 'P-18', dept: 'B-6' },
      { code: 'P-19', dept: 'B-6' },
      { code: 'P-20', dept: 'B-1' },
      { code: 'P-21', dept: 'B-1' },
      { code: 'P-22', dept: 'B-1' },
      { code: 'P-23', dept: 'B-1' },
      { code: 'P-24', dept: 'B-3' },
      { code: 'P-25', dept: 'B-3' },
      { code: 'P-26', dept: 'B-3' },
      { code: 'P-27', dept: 'B-3' },
      { code: 'P-28', dept: 'B-3' },
      { code: 'P-29', dept: 'B-3' },
      { code: 'P-30', dept: 'B-3' },
      { code: 'P-31', dept: 'B-4' },
      { code: 'P-32', dept: 'B-4' },
      { code: 'P-33', dept: 'B-4' },
      { code: 'P-34', dept: 'B-4' },
      { code: 'P-35', dept: 'B-4' },
      { code: 'P-36', dept: 'B-4' },
      { code: 'P-37', dept: 'B-5' },
      { code: 'P-38', dept: 'B-5' },
      { code: 'P-39', dept: 'B-6' },
      { code: 'P-40', dept: 'B-6' },
      { code: 'P-41', dept: 'B-1' },
      { code: 'P-42', dept: 'B-1' },
      { code: 'P-43', dept: 'B-1' },
      { code: 'P-44', dept: 'B-1' },
      { code: 'P-45', dept: 'B-1' },
      { code: 'P-46', dept: 'B-1' },
      { code: 'P-47', dept: 'B-1' },
      { code: 'P-48', dept: 'B-1' },
      { code: 'P-49', dept: 'B-1' },
      { code: 'P-50', dept: 'B-1' },
      { code: 'P-51', dept: 'B-1' },
      { code: 'P-52', dept: 'B-1' },
      { code: 'P-53', dept: 'B-1' },
      { code: 'P-54', dept: 'B-3' },
      { code: 'P-55', dept: 'B-3' },
      { code: 'P-56', dept: 'B-1' },
      { code: 'P-57', dept: 'B-1' },
      { code: 'P-58', dept: 'B-1' },
      { code: 'P-59', dept: 'B-1' },
      { code: 'P-60', dept: 'B-3' },
      { code: 'P-61', dept: 'B-3' },
      { code: 'P-62', dept: 'B-3' },
      { code: 'P-63', dept: 'B-3' },
      { code: 'P-64', dept: 'B-3' },
      { code: 'P-65', dept: 'B-3' }
    ]
  };

  root.PATROL_CONFIG = PATROL_CONFIG;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PATROL_CONFIG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
