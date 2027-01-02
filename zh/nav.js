/* Shared header and footer for the Chinese pages. Each page sets <body data-en="..."> to its English counterpart. */
(function(){
  var here=location.pathname.split('/').pop()||'index.html', en=document.body.getAttribute('data-en')||'../index.html';
  var L=[['practice.html','TMUA 练习'],['glossary.html','术语表'],['guide.html','考试指南']];
  var h=document.createElement('header'); h.className='zbar';
  h.innerHTML='<nav class="in" aria-label="站点导航"><a class="b" href="index.html">Kevinvariant 中文版</a>'
    +L.map(function(l){return '<a href="'+l[0]+'"'+(l[0]===here?' aria-current="page"':'')+'>'+l[1]+'</a>';}).join('')
    +'<a class="en" lang="en" hreflang="en" href="'+en+'">English</a></nav>';
  document.body.prepend(h);
  var f=document.createElement('footer'); f.className='zfoot';
  f.innerHTML='<p>&copy; 2026 Kevin Hu。Kevinvariant 是独立网站，与考试主办方 UAT-UK 及任何大学均无关联。练习记录只保存在你的浏览器中，与英文版共用。<a href="../privacy.html" lang="en">Privacy</a> <a href="../terms.html" lang="en">Terms</a></p>';
  document.querySelector('main').appendChild(f);
})();
