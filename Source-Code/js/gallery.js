// ColourCalm — Personal Gallery (Save, View, Download, Share & Delete)
import { getAllArtworks, deleteArtwork } from "./storage.js";
import { showToast } from "./app.js";

export function initGallery() {
  const root = document.getElementById("gallery-root");
  if (!root) return;

  async function render() {
    const artworks = await getAllArtworks();
    if (!artworks.length) {
      root.className = "card";
      root.innerHTML = `
        <div class="empty-state">
          <div class="empty-orb" aria-hidden="true">🖼️</div>
          <h2>Your Gallery is Empty</h2>
          <p class="muted">Colour a mandala in the Studio and click <strong>Save to Gallery</strong> to see it here.</p>
        </div>
      `;
      return;
    }

    root.className = "gallery-grid";
    root.innerHTML = "";

    artworks.forEach((art) => {
      const card = document.createElement("article");
      card.className = "card gallery-card";
      const dateStr = new Date(art.createdAt).toLocaleDateString();
      card.innerHTML = `
        <img class="gallery-thumb" src="${art.imageDataUrl}" alt="${art.title}" />
        <div class="gallery-meta">
          <span class="gallery-title">${art.title}</span>
          <span class="muted" style="font-size: 0.78rem;">${dateStr}</span>
        </div>
        <div class="gallery-actions">
          <button class="btn btn-soft btn-sm btn-view" type="button">View</button>
          <button class="btn btn-soft btn-sm btn-share" type="button">Share</button>
          <button class="btn btn-soft btn-sm btn-delete" type="button">Delete</button>
        </div>
      `;

      const openPreview = () => openModal(art);
      card.querySelector(".gallery-thumb").addEventListener("click", openPreview);
      card.querySelector(".btn-view").addEventListener("click", openPreview);

      card.querySelector(".btn-share").addEventListener("click", () => shareArtwork(art));

      card.querySelector(".btn-delete").addEventListener("click", async () => {
        await deleteArtwork(art.id);
        showToast("Artwork deleted");
        render();
      });

      root.appendChild(card);
    });
  }

  function openModal(art) {
    const modal = document.getElementById("gallery-modal");
    if (!modal) return;
    document.getElementById("modal-art-title").textContent = art.title;
    document.getElementById("modal-art-img").src = art.imageDataUrl;
    document.getElementById("modal-art-meta").textContent =
      `Saved ${new Date(art.createdAt).toLocaleString()} • ${art.regionsColoured || 0} regions coloured`;

    document.getElementById("modal-download-btn").onclick = () => downloadArtwork(art);
    document.getElementById("modal-share-btn").onclick = () => shareArtwork(art);
    modal.hidden = false;
  }

  function downloadArtwork(art) {
    const a = document.createElement("a");
    a.href = art.imageDataUrl;
    a.download = `${art.title.toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
    showToast("Downloaded PNG");
  }

  async function shareArtwork(art) {
    try {
      if (navigator.share) {
        const res = await fetch(art.imageDataUrl);
        const blob = await res.blob();
        const file = new File([blob], "colourcalm-artwork.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: art.title, text: "Created in ColourCalm", files: [file] });
          return;
        }
        await navigator.share({ title: art.title, text: `My ${art.title} artwork from ColourCalm!` });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`ColourCalm Artwork: ${art.title} (${new Date(art.createdAt).toLocaleDateString()})`);
        showToast("Artwork details copied to clipboard!");
        return;
      }
    } catch {
      // User cancelled or share unsupported; fallback to download
    }
    downloadArtwork(art);
  }

  const closeBtn = document.getElementById("modal-close-btn");
  const modal = document.getElementById("gallery-modal");
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  }

  window.addEventListener("colourcalm:gallery-updated", render);
  render();
}
