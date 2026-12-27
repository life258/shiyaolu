<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#04151c">
<title>噬妖录 · 青崖试炼</title>
<style>
/*CSS*/
</style>
</head>
<body>
<main id="stage" aria-label="噬妖录">
<canvas width="1280" height="720" id="world" aria-label="青崖台战场"></canvas>
<div id="load">入山中</div>
<section id="start" hidden>
 <h1 class="sr">噬妖录</h1>
 <nav>
  <button data-act="start" class="major ornate">踏入山海</button>
  <button data-act="book" class="minor">异兽图鉴</button>
  <button data-act="help" class="minor">修行指引</button>
 </nav>
 <div id="record"></div>
</section>
<section id="hud" hidden>
 <div class="status">
  <div class="avatar"><img id="face" alt=""></div>
  <div class="vitals">
   <div><strong id="realm"></strong><span id="hpText"></span></div>
   <div class="meter blood"><i id="hp"></i></div>
   <div class="meter qi"><i id="meter"></i></div>
  </div>
 </div>
 <div id="chapter"><b id="stageTitle"></b><span id="count"></span><div class="meter" id="bossBar" hidden><i></i></div></div>
 <div id="stats"><span id="kills"></span><span id="clock"></span></div>
 <div id="combo" hidden></div>
 <div id="notices" aria-live="polite"></div>
 <div id="soulstrip">
  <button data-act="soul" class="strip" id="soulbar"></button>
  <button data-act="swap" id="swap"><small>Q</small>换位</button>
 </div>
 <div id="hint"></div>
 <div id="act">
  <button data-skill="dash" id="dash"><em>闪避</em><small>空格</small><i></i></button>
  <button data-skill="parry" id="parry"><em>振刀</em><small>F / 右键</small><i></i></button>
  <button data-skill="ult" id="ult"><em>万剑</em><small>E</small><i></i></button>
  <button data-skill="swing" id="swing"><em>出剑</em><small>J / 左键</small><i></i></button>
 </div>
 <div id="stick"><i></i></div>
</section>
<div id="tools" hidden>
 <button id="music" data-act="music">乐开</button>
 <button id="sound" data-act="sound">音开</button>
 <button id="wide" data-act="full">全屏</button>
 <button id="pause" data-act="pause" hidden>暂停</button>
</div>
<div id="screen" hidden></div>
</main>
<script>
/*ASSETS*/
/*ENGINE*/
/*PAINT*/
/*BROWSER*/
</script></body></html>
