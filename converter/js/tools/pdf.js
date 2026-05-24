/* 
 * OmniTool Pro - PDF Tools Module
 * Secure, in-browser PDF manipulation using PDF-lib, PDF.js, and jsPDF.
 * Implements 14 fully interactive browser-side PDF utilities.
 */

const PDFTools = {
  title: "PDF Toolbox",
  description: "Securely edit, merge, split, compress, watermark, rotate, preview, fill forms, and sign PDF files entirely inside your browser.",
  
  tools: {
    // 1. Merge PDF
    "pdf-merge": {
      name: "Merge PDF",
      icon: "copy",
      description: "Combine multiple PDF documents into a single file in your preferred order.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="merge-dropzone">
            <div class="dropzone-icon"><i data-lucide="file-plus"></i></div>
            <h3>Drag & Drop multiple PDFs here</h3>
            <p>or click to upload files from your device</p>
            <input type="file" id="merge-file-input" multiple accept=".pdf" style="display:none">
          </div>
          <div class="file-list" id="merge-file-list"></div>
          <div class="progress-bar-container" id="merge-progress-container">
            <div class="progress-bar-fill" id="merge-progress-fill"></div>
          </div>
          <div style="margin-top: 24px; display: flex; justify-content: flex-end;">
            <button class="btn-primary" id="merge-btn" disabled>
              <i data-lucide="shuffle"></i> Merge & Download
            </button>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("merge-dropzone");
        const fileInput = document.getElementById("merge-file-input");
        const fileList = document.getElementById("merge-file-list");
        const mergeBtn = document.getElementById("merge-btn");
        const progressContainer = document.getElementById("merge-progress-container");
        const progressFill = document.getElementById("merge-progress-fill");
        let filesArray = [];

        dropzone.onclick = () => fileInput.click();
        dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add("dragover"); };
        dropzone.ondragleave = () => dropzone.classList.remove("dragover");
        dropzone.ondrop = (e) => {
          e.preventDefault();
          dropzone.classList.remove("dragover");
          handleFiles(e.dataTransfer.files);
        };
        fileInput.onchange = () => handleFiles(fileInput.files);

        function handleFiles(files) {
          for (let file of files) {
            if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
              filesArray.push(file);
            }
          }
          renderFileList();
        }

        function renderFileList() {
          if (filesArray.length === 0) {
            fileList.innerHTML = "";
            mergeBtn.disabled = true;
            return;
          }
          mergeBtn.disabled = filesArray.length < 2;
          fileList.innerHTML = filesArray.map((file, idx) => `
            <div class="file-item" data-index="${idx}">
              <div class="file-item-info">
                <i data-lucide="file-text" style="color: hsl(var(--primary-hsl));"></i>
                <span class="file-item-name">${file.name}</span>
                <span class="file-item-size">(${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="nav-btn move-up-btn" data-index="${idx}" ${idx === 0 ? "disabled" : ""}><i data-lucide="arrow-up" style="width:14px;"></i></button>
                <button class="nav-btn move-down-btn" data-index="${idx}" ${idx === filesArray.length - 1 ? "disabled" : ""}><i data-lucide="arrow-down" style="width:14px;"></i></button>
                <button class="nav-btn remove-btn" data-index="${idx}" style="color:hsl(var(--danger-hsl));"><i data-lucide="trash-2" style="width:14px;"></i></button>
              </div>
            </div>
          `).join("");
          lucide.createIcons();

          fileList.querySelectorAll(".remove-btn").forEach(btn => {
            btn.onclick = () => {
              filesArray.splice(parseInt(btn.dataset.index), 1);
              renderFileList();
            };
          });

          fileList.querySelectorAll(".move-up-btn").forEach(btn => {
            btn.onclick = () => {
              const idx = parseInt(btn.dataset.index);
              if (idx > 0) {
                [filesArray[idx], filesArray[idx-1]] = [filesArray[idx-1], filesArray[idx]];
                renderFileList();
              }
            };
          });

          fileList.querySelectorAll(".move-down-btn").forEach(btn => {
            btn.onclick = () => {
              const idx = parseInt(btn.dataset.index);
              if (idx < filesArray.length - 1) {
                [filesArray[idx], filesArray[idx+1]] = [filesArray[idx+1], filesArray[idx]];
                renderFileList();
              }
            };
          });
        }

        mergeBtn.onclick = async () => {
          try {
            App.showToast("Merging PDFs...", "warning");
            progressContainer.style.display = "block";
            progressFill.style.width = "30%";
            
            const mergedPdf = await PDFLib.PDFDocument.create();
            for (let i = 0; i < filesArray.length; i++) {
              progressFill.style.width = `${30 + (i / filesArray.length) * 50}%`;
              const fileBytes = await filesArray[i].arrayBuffer();
              const pdf = await PDFLib.PDFDocument.load(fileBytes);
              const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
              copiedPages.forEach((page) => mergedPdf.addPage(page));
            }
            
            const mergedPdfBytes = await mergedPdf.save();
            progressFill.style.width = "100%";
            const blob = new Blob([mergedPdfBytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "OmniTool_Merged.pdf";
            link.click();
            App.showToast("PDF Merged Successfully!", "success");
            setTimeout(() => { progressContainer.style.display = "none"; }, 1000);
          } catch (e) {
            console.error(e);
            App.showToast("Failed to merge PDFs.", "error");
            progressContainer.style.display = "none";
          }
        };
      }
    },

    // 2. Split PDF
    "pdf-split": {
      name: "Split PDF",
      icon: "scissors",
      description: "Extract specific pages or page ranges from a PDF document into a separate file.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="split-dropzone">
            <div class="dropzone-icon"><i data-lucide="file-plus"></i></div>
            <h3>Drag & Drop your PDF here</h3>
            <p>or click to upload file</p>
            <input type="file" id="split-file-input" accept=".pdf" style="display:none">
          </div>
          <div class="file-list" id="split-file-display" style="margin-top: 16px;"></div>
          <div id="split-controls" style="display:none; margin-top: 24px; padding: 20px; border-radius: var(--border-radius-md); border:1px solid var(--border-hsl); background:hsl(var(--bg-secondary-hsl), 0.3);">
            <h4 style="margin-bottom: 12px;">Splitting Options</h4>
            <div style="display: flex; gap: 16px; margin-bottom: 16px;">
              <div style="flex: 1;">
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">Page Range (e.g. 1-3, 5, 8-10)</label>
                <input type="text" id="split-range-input" placeholder="e.g. 1-3, 5" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>
            </div>
            <div style="display: flex; justify-content: flex-end;">
              <button class="btn-primary" id="split-btn"><i data-lucide="scissors"></i> Split & Download</button>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("split-dropzone");
        const fileInput = document.getElementById("split-file-input");
        const fileDisplay = document.getElementById("split-file-display");
        const controls = document.getElementById("split-controls");
        const rangeInput = document.getElementById("split-range-input");
        const splitBtn = document.getElementById("split-btn");
        let activeFile = null;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };
        dropzone.ondragover = (e) => { e.preventDefault(); };
        dropzone.ondrop = (e) => { e.preventDefault(); if(e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); };

        function loadFile(file) {
          activeFile = file;
          fileDisplay.innerHTML = `<div class="file-item"><span class="file-item-name">${file.name}</span></div>`;
          controls.style.display = "block";
        }

        splitBtn.onclick = async () => {
          if (!activeFile) return;
          try {
            App.showToast("Splitting PDF...", "warning");
            const fileBytes = await activeFile.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(fileBytes);
            const totalPages = pdfDoc.getPageCount();
            const rangeVal = rangeInput.value.trim();
            
            const indices = [];
            const parts = rangeVal.split(",");
            for (let part of parts) {
              part = part.trim();
              if (part.includes("-")) {
                const [start, end] = part.split("-").map(n => parseInt(n));
                for (let idx = start - 1; idx <= end - 1; idx++) {
                  if (idx >= 0 && idx < totalPages) indices.push(idx);
                }
              } else {
                const num = parseInt(part) - 1;
                if (num >= 0 && num < totalPages) indices.push(num);
              }
            }

            const splitPdf = await PDFLib.PDFDocument.create();
            const copiedPages = await splitPdf.copyPages(pdfDoc, indices);
            copiedPages.forEach((page) => splitPdf.addPage(page));

            const splitBytes = await splitPdf.save();
            const blob = new Blob([splitBytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Split_Pages.pdf";
            link.click();
            App.showToast("PDF Split Saved!", "success");
          } catch (e) {
            console.error(e);
            App.showToast("Failed to split PDF.", "error");
          }
        };
      }
    },

    // 3. Compress PDF
    "pdf-compress": {
      name: "Compress PDF",
      icon: "minimize",
      description: "Compress PDF file sizes secure and fast in-browser by downscaling internal canvas resolutions.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="compress-dropzone">
            <div class="dropzone-icon"><i data-lucide="minimize"></i></div>
            <h3>Drag & Drop PDF to Compress</h3>
            <input type="file" id="compress-file-input" accept=".pdf" style="display:none">
          </div>
          <div class="file-list" id="compress-file-display"></div>
          <div id="compress-controls" style="display:none; margin-top:24px; padding:20px; border-radius:var(--border-radius-md); border:1px solid var(--border-hsl); background:hsl(var(--bg-secondary-hsl), 0.3);">
            <div style="margin-bottom:16px;">
              <label style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; margin-bottom:8px;">
                <span>Compression Level</span>
                <span id="compress-level-val">Medium (50%)</span>
              </label>
              <input type="range" id="compress-slider" min="10" max="90" value="50" style="width:100%;">
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button class="btn-primary" id="compress-btn"><i data-lucide="zap"></i> Compress & Download</button>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("compress-dropzone");
        const fileInput = document.getElementById("compress-file-input");
        const fileDisplay = document.getElementById("compress-file-display");
        const controls = document.getElementById("compress-controls");
        const slider = document.getElementById("compress-slider");
        const sliderVal = document.getElementById("compress-level-val");
        const compressBtn = document.getElementById("compress-btn");
        let activeFile = null;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };
        slider.oninput = () => { sliderVal.innerText = `${slider.value}% Compression`; };

        function loadFile(file) {
          activeFile = file;
          fileDisplay.innerHTML = `<div class="file-item"><span class="file-item-name">${file.name}</span></div>`;
          controls.style.display = "block";
        }

        compressBtn.onclick = async () => {
          if (!activeFile) return;
          try {
            App.showToast("Compressing PDF pages...", "warning");
            const fileBytes = await activeFile.arrayBuffer();
            
            // PDF.js render page-by-page, downscale, compile with jsPDF
            const loadingTask = pdfjsLib.getDocument({ data: fileBytes });
            const pdfjsDoc = await loadingTask.promise;
            const totalPages = pdfjsDoc.numPages;

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            const scaleFactor = (100 - parseInt(slider.value)) / 100;

            for (let i = 1; i <= totalPages; i++) {
              if (i > 1) doc.addPage();
              const page = await pdfjsDoc.getPage(i);
              
              // Standard scale 1.0 downscaled by compression slider
              const viewport = page.getViewport({ scale: scaleFactor });
              const canvas = document.createElement("canvas");
              canvas.width = viewport.width;
              canvas.height = viewport.height;
              
              const ctx = canvas.getContext("2d");
              await page.render({ canvasContext: ctx, viewport: viewport }).promise;
              
              const imgUrl = canvas.toDataURL("image/jpeg", 0.6);
              doc.addImage(imgUrl, "JPEG", 0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight());
            }

            doc.save("Compressed_OmniTool.pdf");
            App.showToast("PDF Compressed successfully!", "success");
          } catch (e) {
            console.error(e);
            App.showToast("Compression failed.", "error");
          }
        };
      }
    },

    // 4. JPG to PDF
    "jpg-to-pdf": {
      name: "JPG to PDF",
      icon: "image",
      description: "Convert JPG, PNG, and WebP images into a single professional PDF document.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="jpg-dropzone">
            <div class="dropzone-icon"><i data-lucide="file-image"></i></div>
            <h3>Drag & Drop Images here</h3>
            <p>Supports PNG, JPG, JPEG, and WebP formats</p>
            <input type="file" id="jpg-file-input" multiple accept="image/*" style="display:none">
          </div>
          <div class="file-list" id="jpg-file-list"></div>
          <div style="margin-top: 24px; display: flex; justify-content: flex-end;">
            <button class="btn-primary" id="jpg-pdf-btn" disabled>
              <i data-lucide="file-up"></i> Compile PDF & Download
            </button>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("jpg-dropzone");
        const fileInput = document.getElementById("jpg-file-input");
        const fileList = document.getElementById("jpg-file-list");
        const pdfBtn = document.getElementById("jpg-pdf-btn");
        let imageFiles = [];

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => handleFiles(fileInput.files);

        function handleFiles(files) {
          for (let file of files) {
            if (file.type.startsWith("image/")) imageFiles.push(file);
          }
          renderFileList();
        }

        function renderFileList() {
          if (imageFiles.length === 0) {
            fileList.innerHTML = "";
            pdfBtn.disabled = true;
            return;
          }
          pdfBtn.disabled = false;
          fileList.innerHTML = imageFiles.map((file, idx) => `
            <div class="file-item">
              <span class="file-item-name">${file.name}</span>
              <button class="nav-btn remove-image-btn" data-index="${idx}" style="color:hsl(var(--danger-hsl));"><i data-lucide="trash-2" style="width:14px;"></i></button>
            </div>
          `).join("");
          lucide.createIcons();

          fileList.querySelectorAll(".remove-image-btn").forEach(btn => {
            btn.onclick = () => {
              imageFiles.splice(parseInt(btn.dataset.index), 1);
              renderFileList();
            };
          });
        }

        pdfBtn.onclick = async () => {
          try {
            App.showToast("Compiling images to PDF...", "warning");
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            for (let i = 0; i < imageFiles.length; i++) {
              if (i > 0) doc.addPage();
              const imgUrl = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.readAsDataURL(imageFiles[i]);
              });
              doc.addImage(imgUrl, "JPEG", 0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight());
            }
            doc.save("OmniTool_Images.pdf");
            App.showToast("PDF saved successfully!", "success");
          } catch (e) {
            console.error(e);
            App.showToast("Conversion failed.", "error");
          }
        };
      }
    },

    // 5. PDF to Image
    "pdf-to-image": {
      name: "PDF to Image",
      icon: "file-image",
      description: "Extract pages of a PDF document as high-quality independent images.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="to-img-dropzone">
            <div class="dropzone-icon"><i data-lucide="file-image"></i></div>
            <h3>Drag & Drop PDF to Extract Images</h3>
            <input type="file" id="to-img-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="to-img-workspace" style="display:none; margin-top:24px;">
            <div class="pages-deck" id="to-img-pages-deck" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); gap:20px;"></div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("to-img-dropzone");
        const fileInput = document.getElementById("to-img-file-input");
        const workspace = document.getElementById("to-img-workspace");
        const deck = document.getElementById("to-img-pages-deck");

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          App.showToast("Processing PDF...", "warning");
          const fileBytes = await file.arrayBuffer();
          const loadingTask = pdfjsLib.getDocument({ data: fileBytes });
          const pdfDoc = await loadingTask.promise;
          const totalPages = pdfDoc.numPages;
          
          dropzone.style.display = "none";
          workspace.style.display = "block";
          deck.innerHTML = "";

          for (let i = 1; i <= totalPages; i++) {
            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: 0.5 });
            
            const card = document.createElement("div");
            card.className = "glass-card";
            card.style.cssText = "padding:12px; display:flex; flex-direction:column; align-items:center; gap:8px;";
            
            const canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.width = "100%";
            
            const ctx = canvas.getContext("2d");
            await page.render({ canvasContext: ctx, viewport: viewport }).promise;
            
            const dlBtn = document.createElement("button");
            dlBtn.className = "btn-primary";
            dlBtn.style.padding = "6px 12px";
            dlBtn.innerHTML = "<i data-lucide='download'></i> Page " + i;
            dlBtn.onclick = () => {
              const link = document.createElement("a");
              link.href = canvas.toDataURL("image/png");
              link.download = `Page_${i}.png`;
              link.click();
            };

            card.appendChild(canvas);
            card.appendChild(dlBtn);
            deck.appendChild(card);
          }
          lucide.createIcons();
        }
      }
    },

    // 6. Rotate PDF Pages
    "pdf-rotate": {
      name: "Rotate PDF Pages",
      icon: "rotate-cw",
      description: "Rotate pages of a PDF document 90, 180, or 270 degrees in-browser.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="rot-dropzone">
            <div class="dropzone-icon"><i data-lucide="rotate-cw"></i></div>
            <h3>Drag & Drop PDF to Rotate Pages</h3>
            <input type="file" id="rot-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="rot-workspace" style="display:none; margin-top:24px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:16px;">
              <h4>Rotate Workspace</h4>
              <button class="btn-primary" id="rot-save-btn">Compile PDF</button>
            </div>
            <div class="pages-deck" id="rot-pages-deck" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); gap:20px;"></div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("rot-dropzone");
        const fileInput = document.getElementById("rot-file-input");
        const workspace = document.getElementById("rot-workspace");
        const deck = document.getElementById("rot-pages-deck");
        const saveBtn = document.getElementById("rot-save-btn");
        let activeBytes = null;
        let pagesArray = [];

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
          const totalPages = pdfDoc.getPageCount();
          pagesArray = Array.from({ length: totalPages }, (_, idx) => ({ idx, rotation: 0 }));
          
          dropzone.style.display = "none";
          workspace.style.display = "block";
          renderGrid();
        }

        async function renderGrid() {
          const loadingTask = pdfjsLib.getDocument({ data: activeBytes.slice(0) });
          const pdfjsDoc = await loadingTask.promise;
          deck.innerHTML = "";

          for (let i = 0; i < pagesArray.length; i++) {
            const pageItem = pagesArray[i];
            const card = document.createElement("div");
            card.className = "glass-card";
            card.style.cssText = "padding:12px; display:flex; flex-direction:column; align-items:center; gap:8px;";
            
            const canvas = document.createElement("canvas");
            canvas.style.width = "100%";
            canvas.style.transform = `rotate(${pageItem.rotation}deg)`;
            
            const rotBtn = document.createElement("button");
            rotBtn.className = "btn-secondary";
            rotBtn.innerHTML = "<i data-lucide='rotate-cw'></i> Rotate";
            rotBtn.onclick = () => {
              pageItem.rotation = (pageItem.rotation + 90) % 360;
              renderGrid();
            };

            card.appendChild(canvas);
            card.appendChild(rotBtn);
            deck.appendChild(card);

            const page = await pdfjsDoc.getPage(pageItem.idx + 1);
            const viewport = page.getViewport({ scale: 0.25 });
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          }
          lucide.createIcons();
        }

        saveBtn.onclick = async () => {
          try {
            const pdfDoc = await PDFLib.PDFDocument.create();
            const originalDoc = await PDFLib.PDFDocument.load(activeBytes);
            for (let item of pagesArray) {
              const [copiedPage] = await pdfDoc.copyPages(originalDoc, [item.idx]);
              if (item.rotation > 0) {
                copiedPage.setRotation(PDFLib.degrees(copiedPage.getRotation().angle + item.rotation));
              }
              pdfDoc.addPage(copiedPage);
            }
            const finalBytes = await pdfDoc.save();
            const blob = new Blob([finalBytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Rotated_OmniTool.pdf";
            link.click();
            App.showToast("Rotated PDF compiled!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Save failed.", "error");
          }
        };
      }
    },

    // 7. Rearrange PDF Pages
    "pdf-rearrange": {
      name: "Rearrange PDF Pages",
      icon: "grid",
      description: "Change the layout ordering of pages in a PDF document visually.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="arrange-dropzone">
            <div class="dropzone-icon"><i data-lucide="grid"></i></div>
            <h3>Drag & Drop PDF to Rearrange Pages</h3>
            <input type="file" id="arrange-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="arrange-workspace" style="display:none; margin-top:24px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:16px;">
              <h4>Page Ordering</h4>
              <button class="btn-primary" id="arrange-save-btn">Compile PDF</button>
            </div>
            <div class="pages-deck" id="arrange-pages-deck" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); gap:20px;"></div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("arrange-dropzone");
        const fileInput = document.getElementById("arrange-file-input");
        const workspace = document.getElementById("arrange-workspace");
        const deck = document.getElementById("arrange-pages-deck");
        const saveBtn = document.getElementById("arrange-save-btn");
        let activeBytes = null;
        let pagesArray = [];

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
          const totalPages = pdfDoc.getPageCount();
          pagesArray = Array.from({ length: totalPages }, (_, idx) => idx);
          
          dropzone.style.display = "none";
          workspace.style.display = "block";
          renderGrid();
        }

        async function renderGrid() {
          const loadingTask = pdfjsLib.getDocument({ data: activeBytes.slice(0) });
          const pdfjsDoc = await loadingTask.promise;
          deck.innerHTML = "";

          for (let i = 0; i < pagesArray.length; i++) {
            const pageId = pagesArray[i];
            const card = document.createElement("div");
            card.className = "glass-card";
            card.style.cssText = "padding:12px; display:flex; flex-direction:column; align-items:center; gap:8px;";
            
            const canvas = document.createElement("canvas");
            canvas.style.width = "100%";
            
            const controls = document.createElement("div");
            controls.style.cssText = "display:flex; gap:8px; justify-content:space-between; width:100%;";
            controls.innerHTML = `
              <span>Page ${pageId + 1}</span>
              <div style="display:flex; gap:4px;">
                <button class="nav-btn left-btn" ${i === 0 ? "disabled" : ""}><i data-lucide="arrow-left" style="width:12px;"></i></button>
                <button class="nav-btn right-btn" ${i === pagesArray.length - 1 ? "disabled" : ""}><i data-lucide="arrow-right" style="width:12px;"></i></button>
              </div>
            `;

            card.appendChild(canvas);
            card.appendChild(controls);
            deck.appendChild(card);

            const page = await pdfjsDoc.getPage(pageId + 1);
            const viewport = page.getViewport({ scale: 0.25 });
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          }
          lucide.createIcons();

          deck.querySelectorAll(".left-btn").forEach((btn, idx) => {
            btn.onclick = () => {
              [pagesArray[idx], pagesArray[idx - 1]] = [pagesArray[idx - 1], pagesArray[idx]];
              renderGrid();
            };
          });

          deck.querySelectorAll(".right-btn").forEach((btn, idx) => {
            btn.onclick = () => {
              [pagesArray[idx], pagesArray[idx + 1]] = [pagesArray[idx + 1], pagesArray[idx]];
              renderGrid();
            };
          });
        }

        saveBtn.onclick = async () => {
          try {
            const pdfDoc = await PDFLib.PDFDocument.create();
            const originalDoc = await PDFLib.PDFDocument.load(activeBytes);
            for (let pageIdx of pagesArray) {
              const [copiedPage] = await pdfDoc.copyPages(originalDoc, [pageIdx]);
              pdfDoc.addPage(copiedPage);
            }
            const finalBytes = await pdfDoc.save();
            const blob = new Blob([finalBytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Rearranged_OmniTool.pdf";
            link.click();
            App.showToast("Rearranged PDF saved!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Save failed.", "error");
          }
        };
      }
    },

    // 8. Add Watermark
    "pdf-watermark": {
      name: "Add Watermark",
      icon: "stamp",
      description: "Secure overlay of custom text stamp/watermark on all pages of a PDF document.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="wm-dropzone">
            <div class="dropzone-icon"><i data-lucide="stamp"></i></div>
            <h3>Drag & Drop PDF to Watermark</h3>
            <input type="file" id="wm-file-input" accept=".pdf" style="display:none">
          </div>
          <div class="file-list" id="wm-file-display"></div>
          <div id="wm-controls" style="display:none; margin-top:24px; padding:20px; border-radius:var(--border-radius-md); border:1px solid var(--border-hsl); background:hsl(var(--bg-secondary-hsl), 0.3);">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px;">
              <div>
                <label>Watermark Text</label>
                <input type="text" id="wm-text" value="OmniTool Stamp" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>
              <div>
                <label>Color</label>
                <input type="color" id="wm-color" value="#ef4444" style="width:100%; height:42px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
              </div>
            </div>
            <div style="display:flex; justify-content:flex-end;">
              <button class="btn-primary" id="wm-btn"><i data-lucide="stamp"></i> Apply Watermark</button>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("wm-dropzone");
        const fileInput = document.getElementById("wm-file-input");
        const fileDisplay = document.getElementById("wm-file-display");
        const controls = document.getElementById("wm-controls");
        const wmBtn = document.getElementById("wm-btn");
        let activeFile = null;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        function loadFile(file) {
          activeFile = file;
          fileDisplay.innerHTML = `<div class="file-item"><span class="file-item-name">${file.name}</span></div>`;
          controls.style.display = "block";
        }

        wmBtn.onclick = async () => {
          if (!activeFile) return;
          try {
            App.showToast("Watermarking pages...", "warning");
            const fileBytes = await activeFile.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(fileBytes);
            const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
            const textVal = document.getElementById("wm-text").value;
            const colorVal = document.getElementById("wm-color").value;
            
            const r = parseInt(colorVal.slice(1,3), 16) / 255;
            const g = parseInt(colorVal.slice(3,5), 16) / 255;
            const b = parseInt(colorVal.slice(5,7), 16) / 255;

            for (let page of pdfDoc.getPages()) {
              const { width, height } = page.getSize();
              page.drawText(textVal, {
                x: width / 4,
                y: height / 2,
                size: width / 15,
                font,
                color: PDFLib.rgb(r, g, b),
                opacity: 0.35,
                rotate: PDFLib.degrees(45)
              });
            }

            const bytes = await pdfDoc.save();
            const blob = new Blob([bytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Watermarked.pdf";
            link.click();
            App.showToast("Watermark Saved!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Watermark failed.", "error");
          }
        };
      }
    },

    // 9. PDF Preview
    "pdf-preview": {
      name: "PDF Preview",
      icon: "eye",
      description: "View pages of a PDF document in a high-fidelity glassmorphic interactive reader.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="view-dropzone">
            <div class="dropzone-icon"><i data-lucide="eye"></i></div>
            <h3>Drag & Drop PDF to Preview</h3>
            <input type="file" id="view-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="view-workspace" style="display:none; margin-top:24px; text-align:center;">
            <div class="glass-card" style="padding:12px; display:inline-flex; gap:16px; align-items:center; margin-bottom:16px;">
              <button class="btn-secondary" id="view-prev-btn"><i data-lucide="chevron-left"></i> Previous</button>
              <span id="view-page-indicator">Page 1 of 1</span>
              <button class="btn-secondary" id="view-next-btn">Next <i data-lucide="chevron-right"></i></button>
            </div>
            <div style="display:flex; justify-content:center; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); overflow:hidden; background:hsl(var(--bg-primary-hsl));">
              <canvas id="view-canvas" style="max-width:100%; box-shadow:0 10px 30px rgba(0,0,0,0.1);"></canvas>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("view-dropzone");
        const fileInput = document.getElementById("view-file-input");
        const workspace = document.getElementById("view-workspace");
        const canvas = document.getElementById("view-canvas");
        const prevBtn = document.getElementById("view-prev-btn");
        const nextBtn = document.getElementById("view-next-btn");
        const indicator = document.getElementById("view-page-indicator");
        
        let pdfjsDoc = null;
        let currentPage = 1;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          const fileBytes = await file.arrayBuffer();
          const loadingTask = pdfjsLib.getDocument({ data: fileBytes });
          pdfjsDoc = await loadingTask.promise;
          currentPage = 1;
          
          dropzone.style.display = "none";
          workspace.style.display = "block";
          renderPage();
        }

        async function renderPage() {
          indicator.innerText = `Page ${currentPage} of ${pdfjsDoc.numPages}`;
          const page = await pdfjsDoc.getPage(currentPage);
          const viewport = page.getViewport({ scale: 1.5 });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        }

        prevBtn.onclick = () => {
          if (currentPage > 1) {
            currentPage--;
            renderPage();
          }
        };

        nextBtn.onclick = () => {
          if (currentPage < pdfjsDoc.numPages) {
            currentPage++;
            renderPage();
          }
        };
      }
    },

    // 10. Add Text to PDF
    "pdf-add-text": {
      name: "Add Text to PDF",
      icon: "type",
      description: "Overlay customized rich text tags onto pages of a PDF document.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="text-dropzone">
            <div class="dropzone-icon"><i data-lucide="type"></i></div>
            <h3>Drag & Drop PDF to Draw Text</h3>
            <input type="file" id="text-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="text-workspace" style="display:none; margin-top:24px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
              <div class="glass-card" style="padding:20px; display:flex; flex-direction:column; gap:16px;">
                <h4>Configure Text Stamp</h4>
                <div>
                  <label>Content Text</label>
                  <input type="text" id="add-text-val" value="Sample Stamp" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                  <div>
                    <label>Coordinate X (pt)</label>
                    <input type="number" id="add-text-x" value="50" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                  <div>
                    <label>Coordinate Y (pt)</label>
                    <input type="number" id="add-text-y" value="50" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                </div>
                <div>
                  <label>Font Size</label>
                  <input type="number" id="add-text-size" value="24" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                </div>
                <button class="btn-primary" id="add-text-save-btn">Compile & Download</button>
              </div>
              <div style="display:flex; justify-content:center; align-items:center; border:1px solid var(--border-hsl); background:#111; overflow:hidden;">
                <canvas id="add-text-preview-canvas" style="max-width:100%;"></canvas>
              </div>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("text-dropzone");
        const fileInput = document.getElementById("text-file-input");
        const workspace = document.getElementById("text-workspace");
        const canvas = document.getElementById("add-text-preview-canvas");
        const saveBtn = document.getElementById("add-text-save-btn");
        let activeBytes = null;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          dropzone.style.display = "none";
          workspace.style.display = "block";
          
          // Draw PDF first page for coordinate estimation
          const loadingTask = pdfjsLib.getDocument({ data: activeBytes.slice(0) });
          const pdfDoc = await loadingTask.promise;
          const page = await pdfDoc.getPage(1);
          const viewport = page.getViewport({ scale: 0.75 });
          
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        }

        saveBtn.onclick = async () => {
          try {
            const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
            const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
            const pages = pdfDoc.getPages();
            
            const val = document.getElementById("add-text-val").value;
            const x = parseFloat(document.getElementById("add-text-x").value);
            const y = parseFloat(document.getElementById("add-text-y").value);
            const size = parseFloat(document.getElementById("add-text-size").value);

            if(pages[0]) {
              pages[0].drawText(val, {
                x, y, size, font, color: PDFLib.rgb(0, 0, 0)
              });
            }

            const bytes = await pdfDoc.save();
            const blob = new Blob([bytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Text_Stamped.pdf";
            link.click();
            App.showToast("Custom text PDF saved!", "success");
          } catch (e) {
            console.error(e);
            App.showToast("Overlay text failed.", "error");
          }
        };
      }
    },

    // 11. Highlight PDF
    "pdf-highlight": {
      name: "Highlight PDF",
      icon: "highlighter",
      description: "Apply highlighted markup regions or semitransparent filters to PDF pages.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="hl-dropzone">
            <div class="dropzone-icon"><i data-lucide="highlighter"></i></div>
            <h3>Drag & Drop PDF to Highlight</h3>
            <input type="file" id="hl-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="hl-workspace" style="display:none; margin-top:24px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
              <div class="glass-card" style="padding:20px; display:flex; flex-direction:column; gap:16px;">
                <h4>Configure Highlighter Box</h4>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                  <div>
                    <label>X Coord (pt)</label>
                    <input type="number" id="hl-x" value="60" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                  <div>
                    <label>Y Coord (pt)</label>
                    <input type="number" id="hl-y" value="200" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                  <div>
                    <label>Box Width (pt)</label>
                    <input type="number" id="hl-w" value="120" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                  <div>
                    <label>Box Height (pt)</label>
                    <input type="number" id="hl-h" value="30" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                </div>
                <button class="btn-primary" id="hl-save-btn">Apply Highlight</button>
              </div>
              <div style="display:flex; justify-content:center; align-items:center; background:#111;">
                <canvas id="hl-preview-canvas" style="max-width:100%;"></canvas>
              </div>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("hl-dropzone");
        const fileInput = document.getElementById("hl-file-input");
        const workspace = document.getElementById("hl-workspace");
        const canvas = document.getElementById("hl-preview-canvas");
        const saveBtn = document.getElementById("hl-save-btn");
        let activeBytes = null;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          dropzone.style.display = "none";
          workspace.style.display = "block";
          
          const loadingTask = pdfjsLib.getDocument({ data: activeBytes.slice(0) });
          const pdfDoc = await loadingTask.promise;
          const page = await pdfDoc.getPage(1);
          const viewport = page.getViewport({ scale: 0.75 });
          
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        }

        saveBtn.onclick = async () => {
          try {
            const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
            const page = pdfDoc.getPages()[0];
            
            const x = parseFloat(document.getElementById("hl-x").value);
            const y = parseFloat(document.getElementById("hl-y").value);
            const w = parseFloat(document.getElementById("hl-w").value);
            const h = parseFloat(document.getElementById("hl-h").value);

            if(page) {
              // Highlight yellow rectangle (semi-transparent)
              page.drawRectangle({
                x, y, width: w, height: h,
                color: PDFLib.rgb(1, 1, 0),
                opacity: 0.4
              });
            }

            const bytes = await pdfDoc.save();
            const blob = new Blob([bytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Highlighted.pdf";
            link.click();
            App.showToast("Highlight applied!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Highlight failed.", "error");
          }
        };
      }
    },

    // 12. Draw/Sign PDF
    "pdf-sign": {
      name: "Draw/Sign PDF",
      icon: "pen-tool",
      description: "Draw signature sketches or embed logo signatures securely on PDF pages.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="sign-dropzone">
            <div class="dropzone-icon"><i data-lucide="pen-tool"></i></div>
            <h3>Drag & Drop PDF to Sign</h3>
            <input type="file" id="sign-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="sign-workspace" style="display:none; margin-top:24px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
              <div class="glass-card" style="padding:20px; display:flex; flex-direction:column; gap:16px;">
                <h4>Signature Draw Pad</h4>
                <div style="border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); overflow:hidden; background:white; height:180px;">
                  <canvas id="sign-pad" style="width:100%; height:100%; cursor:crosshair;"></canvas>
                </div>
                <div style="display:flex; justify-content:space-between;">
                  <button class="btn-secondary" id="sign-clear-btn">Clear Canvas</button>
                  <button class="btn-primary" id="sign-save-btn">Sign PDF & Save</button>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                  <div>
                    <label>Signature X Coord</label>
                    <input type="number" id="sign-x" value="50" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                  <div>
                    <label>Signature Y Coord</label>
                    <input type="number" id="sign-y" value="50" style="width:100%; padding:10px; border:1px solid var(--border-hsl); background:var(--glass-bg);">
                  </div>
                </div>
              </div>
              <div style="display:flex; justify-content:center; align-items:center; background:#111;">
                <canvas id="sign-preview-canvas" style="max-width:100%;"></canvas>
              </div>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("sign-dropzone");
        const fileInput = document.getElementById("sign-file-input");
        const workspace = document.getElementById("sign-workspace");
        const previewCanvas = document.getElementById("sign-preview-canvas");
        
        const pad = document.getElementById("sign-pad");
        const padCtx = pad.getContext("2d");
        const clearBtn = document.getElementById("sign-clear-btn");
        const saveBtn = document.getElementById("sign-save-btn");
        let activeBytes = null;
        let drawing = false;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          dropzone.style.display = "none";
          workspace.style.display = "block";
          
          const loadingTask = pdfjsLib.getDocument({ data: activeBytes.slice(0) });
          const pdfDoc = await loadingTask.promise;
          const page = await pdfDoc.getPage(1);
          const viewport = page.getViewport({ scale: 0.75 });
          
          previewCanvas.width = viewport.width;
          previewCanvas.height = viewport.height;
          await page.render({ canvasContext: previewCanvas.getContext("2d"), viewport }).promise;

          // Set pad canvas dimension
          pad.width = pad.offsetWidth;
          pad.height = pad.offsetHeight;
          padCtx.lineWidth = 3;
          padCtx.lineCap = "round";
          padCtx.strokeStyle = "#000000";
        }

        // Draw signatures pad logic
        pad.onmousedown = (e) => { drawing = true; padCtx.beginPath(); padCtx.moveTo(e.offsetX, e.offsetY); };
        pad.onmousemove = (e) => { if(drawing) { padCtx.lineTo(e.offsetX, e.offsetY); padCtx.stroke(); } };
        pad.onmouseup = () => drawing = false;
        
        clearBtn.onclick = () => padCtx.clearRect(0, 0, pad.width, pad.height);

        saveBtn.onclick = async () => {
          try {
            App.showToast("Baking signature tag...", "warning");
            const sigImg = pad.toDataURL("image/png");
            
            const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
            const embeddedSig = await pdfDoc.embedPng(sigImg);
            const page = pdfDoc.getPages()[0];
            
            const x = parseFloat(document.getElementById("sign-x").value);
            const y = parseFloat(document.getElementById("sign-y").value);

            if(page) {
              page.drawImage(embeddedSig, {
                x, y, width: 120, height: 60
              });
            }

            const bytes = await pdfDoc.save();
            const blob = new Blob([bytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Signed_OmniTool.pdf";
            link.click();
            App.showToast("PDF Signature Saved!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Signing PDF failed.", "error");
          }
        };
      }
    },

    // 13. Fill PDF Forms
    "pdf-fill-form": {
      name: "Fill PDF Forms",
      icon: "check-square",
      description: "Interactively fill out forms, text inputs, and checkboxes inside form-enabled PDFs.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="form-dropzone">
            <div class="dropzone-icon"><i data-lucide="check-square"></i></div>
            <h3>Drag & Drop Form-Enabled PDF</h3>
            <input type="file" id="form-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="form-workspace" style="display:none; margin-top:24px;">
            <div class="glass-card" style="padding:20px; display:flex; flex-direction:column; gap:16px;">
              <h4>Interactive PDF Fields Form</h4>
              <div id="form-fields-deck" style="display:flex; flex-direction:column; gap:12px;"></div>
              <div style="display:flex; justify-content:flex-end; margin-top:16px;">
                <button class="btn-primary" id="form-save-btn"><i data-lucide="save"></i> Save & Compile Form</button>
              </div>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("form-dropzone");
        const fileInput = document.getElementById("form-file-input");
        const workspace = document.getElementById("form-workspace");
        const fieldsDeck = document.getElementById("form-fields-deck");
        const saveBtn = document.getElementById("form-save-btn");
        let activeBytes = null;

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
          const form = pdfDoc.getForm();
          const fields = form.getFields();

          if(fields.length === 0) {
            App.showToast("No interactive fields found in this PDF.", "warning");
          }

          fieldsDeck.innerHTML = "";
          dropzone.style.display = "none";
          workspace.style.display = "block";

          for (let field of fields) {
            const name = field.getName();
            const row = document.createElement("div");
            row.style.cssText = "display:flex; flex-direction:column; gap:6px;";
            
            if(field instanceof PDFLib.PDFTextField) {
              row.innerHTML = `
                <label style="font-weight:600; font-size:0.85rem;">Text Field: ${name}</label>
                <input type="text" class="pdf-form-input" data-field-name="${name}" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              `;
            } else if (field instanceof PDFLib.PDFCheckBox) {
              row.innerHTML = `
                <label style="font-weight:600; font-size:0.85rem; display:flex; align-items:center; gap:8px;">
                  <input type="checkbox" class="pdf-form-checkbox" data-field-name="${name}"> Checkbox Field: ${name}
                </label>
              `;
            }
            fieldsDeck.appendChild(row);
          }
        }

        saveBtn.onclick = async () => {
          try {
            App.showToast("Compiling PDF form fields...", "warning");
            const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
            const form = pdfDoc.getForm();

            fieldsDeck.querySelectorAll(".pdf-form-input").forEach(input => {
              const name = input.dataset.fieldName;
              const field = form.getTextField(name);
              field.setText(input.value);
            });

            fieldsDeck.querySelectorAll(".pdf-form-checkbox").forEach(cb => {
              const name = cb.dataset.fieldName;
              const field = form.getCheckBox(name);
              if (cb.checked) field.check();
              else field.uncheck();
            });

            // Save PDF
            const bytes = await pdfDoc.save();
            const blob = new Blob([bytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Filled_Form.pdf";
            link.click();
            App.showToast("PDF Form Filled successfully!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Form compilation failed.", "error");
          }
        };
      }
    },

    // 14. Delete PDF Pages
    "pdf-delete-page": {
      name: "Delete PDF Pages",
      icon: "trash-2",
      description: "Prune document sizes by stripping out unwanted pages from a PDF.",
      render: () => `
        <div class="pdf-tool-container">
          <div class="dropzone" id="del-dropzone">
            <div class="dropzone-icon"><i data-lucide="trash-2"></i></div>
            <h3>Drag & Drop PDF to Delete Pages</h3>
            <input type="file" id="del-file-input" accept=".pdf" style="display:none">
          </div>
          <div id="del-workspace" style="display:none; margin-top:24px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:16px;">
              <h4>Pruning deck</h4>
              <button class="btn-primary" id="del-save-btn">Prune PDF & Save</button>
            </div>
            <div class="pages-deck" id="del-pages-deck" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); gap:20px;"></div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("del-dropzone");
        const fileInput = document.getElementById("del-file-input");
        const workspace = document.getElementById("del-workspace");
        const deck = document.getElementById("del-pages-deck");
        const saveBtn = document.getElementById("del-save-btn");
        let activeBytes = null;
        let pagesArray = [];

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        async function loadFile(file) {
          activeBytes = await file.arrayBuffer();
          const pdfDoc = await PDFLib.PDFDocument.load(activeBytes);
          const totalPages = pdfDoc.getPageCount();
          pagesArray = Array.from({ length: totalPages }, (_, idx) => idx);
          
          dropzone.style.display = "none";
          workspace.style.display = "block";
          renderGrid();
        }

        async function renderGrid() {
          const loadingTask = pdfjsLib.getDocument({ data: activeBytes.slice(0) });
          const pdfjsDoc = await loadingTask.promise;
          deck.innerHTML = "";

          for (let i = 0; i < pagesArray.length; i++) {
            const pageId = pagesArray[i];
            const card = document.createElement("div");
            card.className = "glass-card";
            card.style.cssText = "padding:12px; display:flex; flex-direction:column; align-items:center; gap:8px;";
            
            const canvas = document.createElement("canvas");
            canvas.style.width = "100%";
            
            const delBtn = document.createElement("button");
            delBtn.className = "btn-secondary";
            delBtn.style.color = "hsl(var(--danger-hsl))";
            delBtn.innerHTML = "<i data-lucide='trash-2'></i> Delete";
            delBtn.onclick = () => {
              pagesArray.splice(i, 1);
              if(pagesArray.length === 0) {
                App.showToast("All pages deleted.", "warning");
                workspace.style.display = "none";
                dropzone.style.display = "flex";
                return;
              }
              renderGrid();
            };

            card.appendChild(canvas);
            card.appendChild(delBtn);
            deck.appendChild(card);

            const page = await pdfjsDoc.getPage(pageId + 1);
            const viewport = page.getViewport({ scale: 0.25 });
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          }
          lucide.createIcons();
        }

        saveBtn.onclick = async () => {
          try {
            App.showToast("Compiling pruned pages...", "warning");
            const pdfDoc = await PDFLib.PDFDocument.create();
            const originalDoc = await PDFLib.PDFDocument.load(activeBytes);
            for (let idx of pagesArray) {
              const [copiedPage] = await pdfDoc.copyPages(originalDoc, [idx]);
              pdfDoc.addPage(copiedPage);
            }
            const bytes = await pdfDoc.save();
            const blob = new Blob([bytes], { type: "application/pdf" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "Pruned_OmniTool.pdf";
            link.click();
            App.showToast("Pruned PDF saved!", "success");
          } catch(e) {
            console.error(e);
            App.showToast("Save failed.", "error");
          }
        };
      }
    }
  }
};
