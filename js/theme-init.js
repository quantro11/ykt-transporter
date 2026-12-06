document.documentElement.classList.add("js");
try {
  var u = new URLSearchParams(location.search).get("theme");
  var t = u || localStorage.getItem("ykt_theme");
  if (t === "dark") {
    document.documentElement.dataset.theme = "dark";
    if (u) localStorage.setItem("ykt_theme", "dark");
  } else if (u === "light") {
    localStorage.setItem("ykt_theme", "light");
  }
} catch (_) {}
