const screenshotDialog = document.querySelector(".screenshot-dialog");

if (screenshotDialog?.showModal) {
  const fullScreenshot = screenshotDialog.querySelector("img");

  for (const link of document.querySelectorAll(".screenshot-zoom")) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const thumbnail = link.querySelector("img");
      fullScreenshot.src = thumbnail.currentSrc || link.href;
      fullScreenshot.alt = thumbnail.alt;
      screenshotDialog.showModal();
      event.preventDefault();
    });
  }

  screenshotDialog.querySelector(".zoom-close").addEventListener("click", () => screenshotDialog.close());
  screenshotDialog.addEventListener("click", event => {
    if (event.target === screenshotDialog) screenshotDialog.close();
  });
}
