/* 
 * OmniTool Pro - Image Tools Module
 * Secure canvas-based image processing: Compress, Resize, Crop, Filters, Meme Gen, and QR Creator.
 */

const ImageTools = {
  title: "Image Studio",
  description: "Crop, compress, convert, rotate, filter, and watermark images directly in-browser using HTML5 Canvases.",
  
  tools: {
    "image-compressor": {
      name: "Compress & Convert",
      icon: "minimize",
      description: "Compress image file sizes or convert formats (PNG, JPG, WebP) in real-time.",
      render: () => `
        <div class="image-tool-container">
          <div class="dropzone" id="img-dropzone">
            <div class="dropzone-icon"><i data-lucide="image"></i></div>
            <h3>Drag & Drop Image here</h3>
            <p>PNG, JPEG, WebP supported</p>
            <input type="file" id="img-file-input" accept="image/*" style="display:none">
          </div>
          
          <div class="file-list" id="img-file-display"></div>
          
          <div id="img-compress-controls" style="display:none; margin-top:24px; display:grid; grid-template-columns:1fr 1fr; gap:24px;">
            <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:16px;">
              <h4>Compression Settings</h4>
              <div>
                <label style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">
                  <span>Quality</span>
                  <span id="img-quality-val">80%</span>
                </label>
                <input type="range" id="img-quality-slider" min="10" max="100" value="80" style="width:100%;">
              </div>
              
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">Target Format</label>
                <select id="img-target-format" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
                  <option value="image/jpeg">JPEG (.jpg)</option>
                  <option value="image/png">PNG (.png)</option>
                  <option value="image/webp">WebP (.webp)</option>
                </select>
              </div>

              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">Resize Width (px)</label>
                <input type="number" id="img-width-input" placeholder="Original width" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>

              <button class="btn-primary" id="img-process-btn" style="width:100%; margin-top:10px;">
                <i data-lucide="zap"></i> Compress & Resize
              </button>
            </div>
            
            <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px;">
              <h4>Live Comparison</h4>
              <div style="display:flex; justify-content:space-around; width:100%; font-size:0.85rem;">
                <div style="text-align:center;">
                  <div style="font-weight:700;">Original</div>
                  <div id="img-orig-size" style="color:var(--text-secondary-hsl);">0 KB</div>
                </div>
                <div style="text-align:center;">
                  <div style="font-weight:700; color:hsl(var(--success-hsl));">Processed</div>
                  <div id="img-proc-size" style="color:var(--text-secondary-hsl);">0 KB</div>
                </div>
              </div>
              
              <div style="position:relative; width:100%; height:200px; display:flex; justify-content:center; align-items:center; overflow:hidden; border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl)); border:1px solid var(--border-hsl);">
                <img id="img-processed-preview" style="max-width:100%; max-height:100%; object-fit:contain; display:none;">
                <div id="img-loading-indicator" style="display:none;"><i data-lucide="loader-2" class="animate-spin" style="width:28px; height:28px;"></i></div>
              </div>

              <a id="img-download-link" class="btn-primary" style="display:none; width:100%; text-align:center; justify-content:center;">
                <i data-lucide="download"></i> Download Processed File
              </a>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("img-dropzone");
        const fileInput = document.getElementById("img-file-input");
        const fileDisplay = document.getElementById("img-file-display");
        const controls = document.getElementById("img-compress-controls");
        const qualitySlider = document.getElementById("img-quality-slider");
        const qualityVal = document.getElementById("img-quality-val");
        const formatSelect = document.getElementById("img-target-format");
        const widthInput = document.getElementById("img-width-input");
        const processBtn = document.getElementById("img-process-btn");
        
        const origSizeText = document.getElementById("img-orig-size");
        const procSizeText = document.getElementById("img-proc-size");
        const processedPreview = document.getElementById("img-processed-preview");
        const downloadLink = document.getElementById("img-download-link");
        const loadingIndicator = document.getElementById("img-loading-indicator");

        let activeImgFile = null;
        let originalImgElement = new Image();

        dropzone.onclick = () => fileInput.click();
        dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add("dragover"); };
        dropzone.ondragleave = () => dropzone.classList.remove("dragover");
        dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); if(e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); };
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        qualitySlider.oninput = () => {
          qualityVal.innerText = `${qualitySlider.value}%`;
        };

        function loadFile(file) {
          if (!file.type.startsWith("image/")) {
            App.showToast("Please select a valid image.", "error");
            return;
          }
          activeImgFile = file;
          
          fileDisplay.innerHTML = `
            <div class="file-item">
              <div class="file-item-info">
                <i data-lucide="image" style="color: hsl(var(--primary-hsl));"></i>
                <span class="file-item-name">${file.name}</span>
              </div>
              <button class="nav-btn" id="remove-img-file" style="color:hsl(var(--danger-hsl));"><i data-lucide="x"></i></button>
            </div>
          `;
          lucide.createIcons();
          
          origSizeText.innerText = `${(file.size / 1024).toFixed(1)} KB`;
          controls.style.cssText = "display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-top:24px;";
          dropzone.style.display = "none";
          
          document.getElementById("remove-img-file").onclick = () => {
            activeImgFile = null;
            fileDisplay.innerHTML = "";
            controls.style.cssText = "display:none;";
            dropzone.style.display = "flex";
            processedPreview.style.display = "none";
            downloadLink.style.display = "none";
          };

          // Render image object to retrieve width
          const reader = new FileReader();
          reader.onload = (e) => {
            originalImgElement.src = e.target.result;
            originalImgElement.onload = () => {
              widthInput.value = originalImgElement.width;
            };
          };
          reader.readAsDataURL(file);
        }

        processBtn.onclick = () => {
          if (!activeImgFile || !originalImgElement.src) return;
          loadingIndicator.style.display = "block";
          processedPreview.style.display = "none";
          downloadLink.style.display = "none";
          
          setTimeout(() => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            
            const targetWidth = parseInt(widthInput.value) || originalImgElement.width;
            const ratio = targetWidth / originalImgElement.width;
            const targetHeight = originalImgElement.height * ratio;
            
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            
            ctx.drawImage(originalImgElement, 0, 0, targetWidth, targetHeight);
            
            const format = formatSelect.value;
            const quality = parseFloat(qualitySlider.value) / 100;
            
            const dataUrl = canvas.toDataURL(format, quality);
            
            processedPreview.src = dataUrl;
            processedPreview.style.display = "block";
            loadingIndicator.style.display = "none";
            
            // Calculate size estimation from base64
            const base64Len = dataUrl.split(",")[1].length;
            const sizeInBytes = Math.floor(base64Len * (3 / 4));
            procSizeText.innerText = `${(sizeInBytes / 1024).toFixed(1)} KB`;
            
            downloadLink.href = dataUrl;
            downloadLink.download = `OmniTool_Processed.${format.split("/")[1]}`;
            downloadLink.style.cssText = "display:inline-flex; width:100%; text-align:center; justify-content:center;";
            
            App.showToast("Image compressed successfully!", "success");
          }, 100);
        };
      }
    },

    "image-crop": {
      name: "Crop Image",
      icon: "crop",
      description: "Interactive smart cropping box to align and cut images precisely.",
      render: () => `
        <div class="image-tool-container">
          <div class="dropzone" id="crop-dropzone">
            <div class="dropzone-icon"><i data-lucide="crop"></i></div>
            <h3>Drag & Drop Image to Crop</h3>
            <input type="file" id="crop-file-input" accept="image/*" style="display:none">
          </div>
          <div id="crop-workspace" style="display:none; margin-top:24px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h4>Interactive Cropper</h4>
              <div style="display:flex; gap:8px;">
                <button class="btn-secondary" id="crop-rot-btn"><i data-lucide="rotate-cw"></i> Rotate 90&deg;</button>
                <button class="btn-primary" id="crop-save-btn"><i data-lucide="crop"></i> Crop & Download</button>
              </div>
            </div>
            <div style="max-height:400px; display:flex; justify-content:center; align-items:center; background:hsl(var(--bg-primary-hsl)); border-radius:var(--border-radius-sm); border:1px solid var(--border-hsl); overflow:hidden;">
              <img id="crop-source-img" style="max-width:100%; display:block;">
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("crop-dropzone");
        const fileInput = document.getElementById("crop-file-input");
        const workspace = document.getElementById("crop-workspace");
        const sourceImg = document.getElementById("crop-source-img");
        const rotBtn = document.getElementById("crop-rot-btn");
        const saveBtn = document.getElementById("crop-save-btn");
        let cropper = null;

        dropzone.onclick = () => fileInput.click();
        dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add("dragover"); };
        dropzone.ondragleave = () => dropzone.classList.remove("dragover");
        dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); if(e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); };
        fileInput.onchange = () => { if(fileInput.files[0]) loadFile(fileInput.files[0]); };

        function loadFile(file) {
          if (!file.type.startsWith("image/")) return;
          const reader = new FileReader();
          reader.onload = (e) => {
            sourceImg.src = e.target.result;
            dropzone.style.display = "none";
            workspace.style.display = "block";
            
            if (cropper) cropper.destroy();
            
            setTimeout(() => {
              cropper = new Cropper(sourceImg, {
                aspectRatio: NaN,
                viewMode: 1,
                responsive: true
              });
            }, 100);
          };
          reader.readAsDataURL(file);
        }

        rotBtn.onclick = () => {
          if (cropper) cropper.rotate(90);
        };

        saveBtn.onclick = () => {
          if (!cropper) return;
          const canvas = cropper.getCroppedCanvas();
          const croppedUrl = canvas.toDataURL("image/png");
          
          const link = document.createElement("a");
          link.href = croppedUrl;
          link.download = "OmniTool_Cropped.png";
          link.click();
          App.showToast("Image Cropped successfully!", "success");
        };
      }
    },

    "image-filters": {
      name: "Photo Filter Lab",
      icon: "sliders",
      description: "Apply modern CSS filters like blur, brightness, contrast, grayscale, and sepia instantly.",
      render: () => `
        <div class="image-tool-container" style="display:grid; grid-template-columns:1fr 1.2fr; gap:24px;">
          <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:16px;">
            <h4>Filter Adjustments</h4>
            
            <div class="dropzone" id="filter-dropzone" style="padding:20px;">
              <div class="dropzone-icon"><i data-lucide="upload"></i></div>
              <h5 style="margin:0;">Upload Image</h5>
              <input type="file" id="filter-file-input" accept="image/*" style="display:none">
            </div>
            
            <div>
              <label style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:600; margin-bottom:4px;">
                <span>Blur</span>
                <span id="f-blur-val">0px</span>
              </label>
              <input type="range" class="filter-slider" id="f-blur" min="0" max="15" value="0" style="width:100%;">
            </div>
            
            <div>
              <label style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:600; margin-bottom:4px;">
                <span>Grayscale</span>
                <span id="f-gray-val">0%</span>
              </label>
              <input type="range" class="filter-slider" id="f-gray" min="0" max="100" value="0" style="width:100%;">
            </div>

            <div>
              <label style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:600; margin-bottom:4px;">
                <span>Sepia</span>
                <span id="f-sepia-val">0%</span>
              </label>
              <input type="range" class="filter-slider" id="f-sepia" min="0" max="100" value="0" style="width:100%;">
            </div>

            <div>
              <label style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:600; margin-bottom:4px;">
                <span>Brightness</span>
                <span id="f-bright-val">100%</span>
              </label>
              <input type="range" class="filter-slider" id="f-bright" min="50" max="150" value="100" style="width:100%;">
            </div>
            
            <button class="btn-primary" id="filter-save-btn" disabled style="width:100%;">
              <i data-lucide="download"></i> Apply & Download
            </button>
          </div>
          
          <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:300px;">
            <h4>Workspace Canvas</h4>
            <div style="width:100%; height:320px; margin-top:16px; display:flex; justify-content:center; align-items:center; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); overflow:hidden; background:hsl(var(--bg-primary-hsl));">
              <img id="filter-preview-img" style="max-width:100%; max-height:100%; object-fit:contain; display:none; transition: filter 0.1s ease;">
              <span id="filter-preview-placeholder" style="color:var(--text-secondary-hsl); font-size:0.9rem;">Upload an image to start editing</span>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const dropzone = document.getElementById("filter-dropzone");
        const fileInput = document.getElementById("filter-file-input");
        const previewImg = document.getElementById("filter-preview-img");
        const placeholder = document.getElementById("filter-preview-placeholder");
        const saveBtn = document.getElementById("filter-save-btn");
        
        const bSlider = document.getElementById("f-blur");
        const gSlider = document.getElementById("f-gray");
        const sSlider = document.getElementById("f-sepia");
        const brSlider = document.getElementById("f-bright");

        dropzone.onclick = () => fileInput.click();
        fileInput.onchange = () => {
          if (fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
              previewImg.src = e.target.result;
              previewImg.style.display = "block";
              placeholder.style.display = "none";
              saveBtn.disabled = false;
              updateFilters();
            };
            reader.readAsDataURL(fileInput.files[0]);
          }
        };

        // Live filters updates on slides
        const sliders = document.querySelectorAll(".filter-slider");
        sliders.forEach(slider => {
          slider.oninput = () => {
            document.getElementById(`${slider.id}-val`).innerText = 
              slider.id === "f-blur" ? `${slider.value}px` : `${slider.value}%`;
            updateFilters();
          };
        });

        function updateFilters() {
          if (!previewImg.src) return;
          const blur = bSlider.value;
          const gray = gSlider.value;
          const sepia = sSlider.value;
          const bright = brSlider.value;
          
          previewImg.style.filter = `blur(${blur}px) grayscale(${gray}%) sepia(${sepia}%) brightness(${bright}%)`;
        }

        saveBtn.onclick = () => {
          if (!previewImg.src) return;
          App.showToast("Baking image filters...", "warning");
          
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          
          const img = new Image();
          img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Draw using canvas filters
            ctx.filter = `blur(${bSlider.value}px) grayscale(${gSlider.value}%) sepia(${sSlider.value}%) brightness(${brSlider.value}%)`;
            ctx.drawImage(img, 0, 0);
            
            const link = document.createElement("a");
            link.href = canvas.toDataURL("image/png");
            link.download = "OmniTool_Filtered.png";
            link.click();
            App.showToast("Filtered Image Saved!", "success");
          };
          img.src = previewImg.src;
        };
      }
    },

    "image-qr": {
      name: "QR Code Generator",
      icon: "qr-code",
      description: "Instantly convert links, passwords, or custom text blocks into highly compatible vector QR Codes.",
      render: () => `
        <div class="image-tool-container" style="max-width:550px; margin:0 auto;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px;">
            <h4>QR Builder</h4>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">Text or URL Endpoint</label>
              <input type="text" id="qr-input-text" value="https://omnitool.io" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">Size / Padding</label>
                <select id="qr-size" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
                  <option value="4">Small</option>
                  <option value="6" selected>Medium</option>
                  <option value="10">High Def</option>
                </select>
              </div>
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom: 8px;">Error Correction</label>
                <select id="qr-error" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
                  <option value="L">L (7% Recovery)</option>
                  <option value="M" selected>M (15% Recovery)</option>
                  <option value="H">H (30% Recovery)</option>
                </select>
              </div>
            </div>
            
            <div style="display:flex; justify-content:center; padding:20px; border:1px dashed var(--border-hsl); border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl));">
              <div id="qr-code-holder"></div>
            </div>
            
            <button class="btn-primary" id="qr-download-btn" style="justify-content:center; width:100%;">
              <i data-lucide="download"></i> Download QR Code (PNG)
            </button>
          </div>
        </div>
      `,
      init: () => {
        const input = document.getElementById("qr-input-text");
        const qrSize = document.getElementById("qr-size");
        const qrError = document.getElementById("qr-error");
        const holder = document.getElementById("qr-code-holder");
        const downloadBtn = document.getElementById("qr-download-btn");

        function makeQR() {
          try {
            holder.innerHTML = "";
            const val = input.value.trim() || "OmniTool Pro";
            const qr = qrcode(0, qrError.value);
            qr.addData(val);
            qr.make();
            
            const cell = parseInt(qrSize.value);
            const imgHtml = qr.createImgTag(cell, 8);
            holder.innerHTML = imgHtml;
          } catch (e) {
            console.error(e);
            holder.innerHTML = `<span style="color:hsl(var(--danger-hsl)); font-size:0.8rem;">Text limits exceeded for chosen QR parameters.</span>`;
          }
        }

        input.oninput = makeQR;
        qrSize.onchange = makeQR;
        qrError.onchange = makeQR;
        
        makeQR(); // Run once initially

        downloadBtn.onclick = () => {
          const img = holder.querySelector("img");
          if (!img) return;
          
          const link = document.createElement("a");
          link.href = img.src;
          link.download = "OmniTool_QRCode.png";
          link.click();
          App.showToast("QR Code Downloaded!", "success");
        };
      }
    }
  }
};
