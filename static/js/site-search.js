/* 桌面搜索的收尾逻辑：ESC / 点击别处真正关闭。
   LoveIt 点放大镜时会 add body.blur + .open，但只有点击 #mask 才撤销；
   桌面端我们把遮罩藏了，这两个状态就残留下来（整页一直处于“模态”状态）。
   这个脚本在 DOM 就绪后再接管，保证 ESC 与外部点击都能收起。 */
(() => {
  const init = () => {
    const box = document.getElementById("search-desktop");
    const input = document.getElementById("search-input-desktop");
    if (!box || !input) return;

    const desktop = () => window.matchMedia("(min-width: 681px)").matches;
    const isOpen = () => box.classList.contains("open") || box.matches(":focus-within");

    const close = () => {
      if (input.value) {
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
      input.blur();
      box.classList.remove("open");
      const clear = document.getElementById("search-clear-desktop");
      if (clear) clear.style.display = "none";
      const loading = document.getElementById("search-loading-desktop");
      if (loading) loading.style.display = "none";
      if (desktop()) document.body.classList.remove("blur");
    };

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape" || !desktop() || !isOpen()) return;
        event.preventDefault();
        event.stopPropagation();
        close();
      },
      true,
    );

    document.addEventListener("click", (event) => {
      if (!desktop()) return;
      if (box.contains(event.target)) return;
      if (isOpen()) {
        close();
        return;
      }
      if (document.body.classList.contains("blur")) {
        const mobileMenu = document.getElementById("menu-mobile");
        if (!mobileMenu || !mobileMenu.classList.contains("active")) {
          document.body.classList.remove("blur");
        }
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
