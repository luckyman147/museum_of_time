/* Drop-in logo: if media/brand/logo.png exists, it replaces the built-in logo everywhere (top bar, loader, browser tab icon).
   Make it with scripts/make_logo.py. For a quick try without installing: add ?logo=media/brand/yourfile.png to the page address. */
(function(){
  var q=new URLSearchParams(location.search).get("logo");
  var src=q||"media/brand/logo.png?v=1";
  function apply(){
    var im=new Image();
    im.onload=function(){
      document.querySelectorAll("svg.mf").forEach(function(s){
        var i=document.createElement("img");i.src=src;i.alt="";i.setAttribute("aria-hidden","true");
        i.className="mf-img"+(s.classList.contains("big")?" big":"");s.replaceWith(i);
      });
      var l=document.querySelector('link[rel="icon"]');if(l){l.type="image/png";l.href=src;if(!q){var f=new Image();f.onload=function(){l.href="media/brand/favicon.png?v=1"};f.src="media/brand/favicon.png?v=1"}}
    };
    im.src=src; /* a missing file is fine: the built-in logo stays */
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply);else apply();
})();
