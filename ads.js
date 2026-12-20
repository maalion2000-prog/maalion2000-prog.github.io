// ===== 広告の設定 =====
// AdSense の審査に通ったら、下の2つに自分の値を入れてください。
// 空のままなら広告は表示されません（広告なしで動きます）。
//   AD_CLIENT … 「ca-pub-」から始まるサイト運営者ID
//   AD_SLOT   … 作成した広告ユニットのID（数字）
const AD_CLIENT = '';
const AD_SLOT = '';

// ===== ここから下は変更不要 =====
(function () {
  const box = document.getElementById('adbox');
  if (!box || !/^ca-pub-\d+$/.test(AD_CLIENT) || !/^\d+$/.test(AD_SLOT)) return;
  if (!navigator.onLine) return;
  const ins = box.querySelector('ins.adsbygoogle');
  ins.setAttribute('data-ad-client', AD_CLIENT);
  ins.setAttribute('data-ad-slot', AD_SLOT);
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + AD_CLIENT;
  s.onload = () => { box.hidden = false; try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { box.hidden = true; } };
  document.head.appendChild(s);
})();
