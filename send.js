// 受け口GASへ送って、本当に受け付けられたかを確かめる。
// 以前は mode:'no-cors' で送っていたため、失敗しても「送れました」と出ていた。
//
// 受け口GASは {"ok":true} / {"ok":false} の JSON を返し、CORS（Access-Control-Allow-Origin: *）も付いている。
// - JSON に ok があれば、それで成否を決める（ok:true のときだけ成功）
// - JSON に ok が無い・JSON でない返事（古い版の受け口）でも、HTTP 200 で GAS のエラーページでなければ成功とみなす
//   → 受け口の新旧どちらでも壊れない
// - 通信できない・HTTP エラー・ok:false・GAS のエラーページは失敗（呼び出し側で「もう一度送ってください」を出す）
(function (root) {
  function looksLikeGasError(text) {
    return /<title>[^<]*(error|エラー)/i.test(text) ||
      /\b(TypeError|ReferenceError|SyntaxError|Exception):/.test(text);
  }

  async function sendToReceiver(url, params, fetchImpl) {
    const f = fetchImpl || root.fetch.bind(root);
    if (!url) throw new Error('送り先が設定されていません');
    // URLSearchParams の本文は「単純なリクエスト」なので、事前確認（preflight）なしで送れる
    const res = await f(url, { method: 'POST', body: params, redirect: 'follow' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    let j = null;
    try { j = JSON.parse(text); } catch (e) { j = null; }
    if (j && typeof j === 'object' && 'ok' in j) {
      if (j.ok !== true) throw new Error('受け口が ok:false を返しました');
      return j;
    }
    if (looksLikeGasError(text)) throw new Error('受け口でエラーが起きました');
    return { ok: true, legacy: true };
  }

  root.sendToReceiver = sendToReceiver;
  if (typeof module !== 'undefined' && module.exports) module.exports = { sendToReceiver };
})(typeof window !== 'undefined' ? window : globalThis);
