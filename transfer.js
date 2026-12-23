(() => {
  "use strict";
  const target = "https://kyofreeze.kokokikaku.com";
  const key = "kyofreeze.web.notebook.v1";
  const state = document.getElementById("state");
  if (window !== window.top || location.origin !== "https://studio8080.github.io") return;
  function snapshot() {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    if (raw.length > 65536) throw new Error();
    const { saved, review, best, pose } = JSON.parse(raw);
    const list = (arr, limit) => Array.isArray(arr) && arr.length <= limit &&
      new Set(arr).size === arr.length && arr.every(s => typeof s === "string" && s.length <= 128);
    if (!list(saved, 12) || !list(review, 8) ||
        !(best === null || (Number.isInteger(best) && best >= 0 && best <= 10)) ||
        !["pose","stroll","spring"].includes(pose) || (pose !== "pose" && best < 4)) throw new Error();
    if (!saved.length && !review.length && best === null) return null;
    return { format: key, data: { saved, review, best, pose } };
  }
  try {
    const payload = snapshot();
    if (!payload) {
      state.textContent = "このブラウザには旧サイトの記録が見つかりません。以前使った端末とブラウザで、もう一度開いてください。";
      return;
    }
    const { saved, review, best } = payload.data;
    state.textContent = "保存札 " + saved.length + "枚　復習札 " + review.length + "枚　検定 " + (best === null ? "未受検" : best + "点");
    const copy = document.getElementById("copy");
    const parentTab = window.opener;
    document.getElementById("actions").hidden = false;
    copy.hidden = !parentTab;
    copy.onclick = () => {
      if (!parentTab || parentTab.closed) {
        state.textContent = "新しいサイトの「ことは帖」から開き直すか、ファイルで引き継いでください。";
        return;
      }
      parentTab.postMessage(payload, target);
      state.textContent = "元のタブに戻って、引き継ぐ内容をご確認ください。確認画面が出ない場合はファイルをご利用ください。";
      parentTab.focus();
    };
    document.getElementById("download").onclick = () => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify(payload)], {type:"application/json"}));
      link.download = "kyofreeze-" + Date.now() + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    };
  } catch {
    state.textContent = "元の記録を読み込めません。ブラウザの保存設定をご確認ください。記録は変更していません。";
  }
})();
