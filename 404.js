(function(){
  var p = window.location.pathname;
  var base = p.startsWith('/portfolio') ? '/portfolio' : '';
  var match = p.match(/\/(home|about|work|achievements|education|writeups|contact)\/?$/i);
  if (match) {
    window.location.replace(base + '/' + match[1].toLowerCase());
  }
})();
