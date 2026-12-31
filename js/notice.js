(function(){
  window.__wwNotice = function(msg){
    var old = document.getElementById('ww-notice'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'ww-notice'; el.setAttribute('role', 'status'); el.textContent = String(msg == null ? '' : msg);
    el.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:999;max-width:min(92vw,420px);text-align:center;background:rgba(250,244,255,.97);color:#463a5e;border:1px solid #d8b56a;border-radius:18px;padding:12px 18px;font:15px -apple-system,system-ui,sans-serif;box-shadow:0 8px 24px rgba(60,40,90,.25)';
    document.body.appendChild(el); setTimeout(function(){ el.remove(); }, 3000);
  };
  window.__wwConfirm = function(msg){ return window.confirm(String(msg == null ? 'Are you sure?' : msg)); };
})();
