/* One saved state object for the whole app, split into namespaces so each part keeps its own data:
   h = dashboard/binder/agenda/settings (host), m = Academy mandala progress, j = My Healing Journey (private),
   c = Label the Cell, a = 3D anatomy.  Each part talks to its own window.__xB bridge. */
(function(){
  var R = window.hatchWidget, P = null, C = null, last = {}, K = ['h','m','j','c','a'];
  function root(){
    if (!P) P = Promise.resolve(R && R.getState ? R.getState({}) : {}).then(function(s){
      C = (s && typeof s === 'object') ? s : {};
      K.forEach(function(k){ last[k] = JSON.stringify(C[k]); });
      return C;
    }, function(){ C = {}; return C; });
    return P;
  }
  function ns(k){
    return {
      getState: function(d){ return root().then(function(c){ return c[k] != null ? c[k] : d; }); },
      setState: function(v){ root().then(function(c){ c[k] = v; last[k] = JSON.stringify(v); if (R && R.setState) R.setState(c); }); }
    };
  }
  window.__hB = ns('h'); window.__mB = ns('m'); window.__jB = ns('j'); window.__cB = ns('c'); window.__aB = ns('a');
  window.addEventListener('hatch-widget-state', function(e){
    var s = e.detail && e.detail.state; if (!s || typeof s !== 'object') return; C = s;
    K.forEach(function(k){
      var j = JSON.stringify(s[k]);
      if (s[k] != null && j !== last[k]) { last[k] = j; window.dispatchEvent(new CustomEvent('ww-' + k + '-state', { detail: { state: s[k] } })); }
    });
  });
})();
