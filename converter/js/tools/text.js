/* 
 * OmniTool Pro - Text Tools Module
 * Secure, fast browser-side text analytics, converters, generators, and diffing engines.
 */

const TextTools = {
  title: "Text Alchemist",
  description: "Count characters, analyze words, generate passwords, clean whitespace, and compare texts in real-time.",
  
  tools: {
    "text-counter": {
      name: "Word & Character Counter",
      icon: "file-text",
      description: "Count characters, sentences, lines, reading time, and detailed paragraphs instantly.",
      render: () => `
        <div class="text-tool-container" style="display:flex; flex-direction:column; gap:20px;">
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:16px;">
            <div class="glass-card" style="padding:16px; text-align:center; border:1px solid var(--border-hsl);">
              <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Characters</span>
              <strong id="tc-chars" style="display:block; font-size:1.8rem; margin-top:4px;">0</strong>
            </div>
            <div class="glass-card" style="padding:16px; text-align:center; border:1px solid var(--border-hsl);">
              <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Words</span>
              <strong id="tc-words" style="display:block; font-size:1.8rem; margin-top:4px;">0</strong>
            </div>
            <div class="glass-card" style="padding:16px; text-align:center; border:1px solid var(--border-hsl);">
              <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Sentences</span>
              <strong id="tc-sentences" style="display:block; font-size:1.8rem; margin-top:4px;">0</strong>
            </div>
            <div class="glass-card" style="padding:16px; text-align:center; border:1px solid var(--border-hsl);">
              <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Paragraphs</span>
              <strong id="tc-paragraphs" style="display:block; font-size:1.8rem; margin-top:4px;">0</strong>
            </div>
            <div class="glass-card" style="padding:16px; text-align:center; border:1px solid var(--border-hsl);">
              <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Read Time</span>
              <strong id="tc-time" style="display:block; font-size:1.4rem; margin-top:8px;">0s</strong>
            </div>
          </div>

          <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); position:relative;">
            <textarea id="tc-input" placeholder="Paste or type your text here to begin analytics..." style="width:100%; min-height:280px; padding:16px; border:none; resize:vertical; background:transparent; font-family:var(--font-sans); line-height:1.6; font-size:0.95rem;"></textarea>
            <button class="btn-secondary" id="tc-copy" style="position:absolute; bottom:16px; right:16px;">
              <i data-lucide="copy"></i> Copy Text
            </button>
          </div>
        </div>
      `,
      init: () => {
        const input = document.getElementById("tc-input");
        const chars = document.getElementById("tc-chars");
        const words = document.getElementById("tc-words");
        const sentences = document.getElementById("tc-sentences");
        const paragraphs = document.getElementById("tc-paragraphs");
        const timeVal = document.getElementById("tc-time");
        const copyBtn = document.getElementById("tc-copy");

        input.oninput = () => {
          const txt = input.value;
          
          chars.innerText = txt.length;
          
          const wordArr = txt.trim().split(/\s+/).filter(w => w.length > 0);
          words.innerText = wordArr.length;
          
          const sentenceArr = txt.split(/[.!?]+/).filter(s => s.trim().length > 0);
          sentences.innerText = sentenceArr.length;
          
          const paragraphArr = txt.split(/\n+/).filter(p => p.trim().length > 0);
          paragraphs.innerText = paragraphArr.length;
          
          // Reading speed estimate (avg 200 words per minute)
          const readSecs = Math.ceil((wordArr.length / 200) * 60);
          timeVal.innerText = readSecs >= 60 ? `${Math.floor(readSecs / 60)}m` : `${readSecs}s`;
        };

        copyBtn.onclick = () => {
          if(!input.value) return;
          navigator.clipboard.writeText(input.value);
          App.showToast("Copied to clipboard!", "success");
        };
      }
    },

    "text-compare": {
      name: "Text Diff Checker",
      icon: "columns",
      description: "Compare two text documents side-by-side and highlight additions/deletions.",
      render: () => `
        <div class="text-tool-container" style="display:flex; flex-direction:column; gap:20px;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
            <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl);">
              <h5 style="margin-bottom:8px;">Original Text</h5>
              <textarea id="diff-orig" placeholder="Enter original text..." style="width:100%; min-height:180px; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg); font-family:var(--font-mono); font-size:0.85rem;"></textarea>
            </div>
            <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl);">
              <h5 style="margin-bottom:8px;">Modified Text</h5>
              <textarea id="diff-mod" placeholder="Enter modified text..." style="width:100%; min-height:180px; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg); font-family:var(--font-mono); font-size:0.85rem;"></textarea>
            </div>
          </div>
          
          <div style="display:flex; justify-content:center;">
            <button class="btn-primary" id="diff-compare-btn"><i data-lucide="split"></i> Run Diff Comparison</button>
          </div>

          <div class="glass-card" id="diff-result-wrapper" style="display:none; padding:20px; border:1px solid var(--border-hsl);">
            <h4 style="margin-bottom:12px;">Visual Differences</h4>
            <div id="diff-visual-deck" style="font-family:var(--font-mono); font-size:0.88rem; white-space:pre-wrap; line-height:1.6; padding:12px; background:hsl(var(--bg-primary-hsl)); border-radius:var(--border-radius-sm); border:1px solid var(--border-hsl);">
              <!-- Diff lines output -->
            </div>
          </div>
        </div>
      `,
      init: () => {
        const origArea = document.getElementById("diff-orig");
        const modArea = document.getElementById("diff-mod");
        const compareBtn = document.getElementById("diff-compare-btn");
        const wrapper = document.getElementById("diff-result-wrapper");
        const visualDeck = document.getElementById("diff-visual-deck");

        compareBtn.onclick = () => {
          const origLines = origArea.value.split("\n");
          const modLines = modArea.value.split("\n");
          
          let outputHtml = "";
          const maxLines = Math.max(origLines.length, modLines.length);
          
          for (let i = 0; i < maxLines; i++) {
            const ol = origLines[i];
            const ml = modLines[i];
            
            if (ol === ml) {
              if (ol !== undefined) {
                outputHtml += `<div style="padding:2px 8px; color:var(--text-secondary-hsl);">  ${ol}</div>`;
              }
            } else {
              if (ol !== undefined) {
                outputHtml += `<div style="padding:2px 8px; background:rgba(239, 68, 68, 0.15); color:#f87171;">- ${ol}</div>`;
              }
              if (ml !== undefined) {
                outputHtml += `<div style="padding:2px 8px; background:rgba(16, 185, 129, 0.15); color:#34d399;">+ ${ml}</div>`;
              }
            }
          }
          
          visualDeck.innerHTML = outputHtml;
          wrapper.style.display = "block";
          App.showToast("Diff rendered successfully!", "success");
        };
      }
    },

    "text-password": {
      name: "Password Architect",
      icon: "key",
      description: "Secure locally calculated strong passwords with variable lengths and character sets.",
      render: () => `
        <div class="text-tool-container" style="max-width:550px; margin:0 auto;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px;">
            <h4>Build Secure Key</h4>
            
            <div style="position:relative; background:hsl(var(--bg-primary-hsl)); padding:16px; border-radius:var(--border-radius-sm); border:1px solid var(--border-hsl); font-family:var(--font-mono); font-weight:700; font-size:1.15rem; text-align:center; min-height:56px; display:flex; align-items:center; justify-content:center; word-break:break-all;">
              <span id="pw-output">Click Generate</span>
              <button class="nav-btn" id="pw-copy-btn" style="position:absolute; right:8px; top:50%; transform:translateY(-50%);" title="Copy"><i data-lucide="copy" style="width:16px;"></i></button>
            </div>
            
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label style="font-size:0.85rem; font-weight:600;">Key Length: <span id="pw-length-val">16</span></label>
              <input type="range" id="pw-length-slider" min="6" max="32" value="16" style="width:60%;">
            </div>
            
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; cursor:pointer;"><input type="checkbox" id="pw-caps" checked> A-Z Uppercase</label>
              <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; cursor:pointer;"><input type="checkbox" id="pw-numbers" checked> 0-9 Numbers</label>
              <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; cursor:pointer;"><input type="checkbox" id="pw-symbols" checked> !@#$ Symbols</label>
              <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; cursor:pointer;"><input type="checkbox" id="pw-small" checked> a-z Lowercase</label>
            </div>
            
            <button class="btn-primary" id="pw-gen-btn" style="justify-content:center; width:100%;">
              <i data-lucide="shield-check"></i> Generate Secure Key
            </button>
          </div>
        </div>
      `,
      init: () => {
        const lenSlider = document.getElementById("pw-length-slider");
        const lenVal = document.getElementById("pw-length-val");
        const output = document.getElementById("pw-output");
        
        const capsCB = document.getElementById("pw-caps");
        const numCB = document.getElementById("pw-numbers");
        const symCB = document.getElementById("pw-symbols");
        const smallCB = document.getElementById("pw-small");
        
        const copyBtn = document.getElementById("pw-copy-btn");
        const genBtn = document.getElementById("pw-gen-btn");

        lenSlider.oninput = () => {
          lenVal.innerText = lenSlider.value;
        };

        function generate() {
          const length = parseInt(lenSlider.value);
          let pool = "";
          
          if (capsCB.checked) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
          if (numCB.checked) pool += "0123456789";
          if (symCB.checked) pool += "!@#$%^&*()_+~`|}{[]:;?><,./-=";
          if (smallCB.checked) pool += "abcdefghijklmnopqrstuvwxyz";
          
          if (!pool) {
            output.innerText = "Select at least one set!";
            return;
          }
          
          let password = "";
          for (let i = 0; i < length; i++) {
            password += pool.charAt(Math.floor(Math.random() * pool.length));
          }
          
          output.innerText = password;
        }

        genBtn.onclick = generate;
        copyBtn.onclick = () => {
          const pwText = output.innerText;
          if(pwText === "Click Generate" || pwText === "Select at least one set!") return;
          navigator.clipboard.writeText(pwText);
          App.showToast("Secure key copied!", "success");
        };

        generate(); // initial run
      }
    },

    "text-transformers": {
      name: "Transformations Utility",
      icon: "repeat",
      description: "Quickly convert cases, sort lines, strip duplicate spaces, and generate slugs.",
      render: () => `
        <div class="text-tool-container" style="display:grid; grid-template-columns:1.2fr 1fr; gap:24px;">
          <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); position:relative;">
            <textarea id="trans-input" placeholder="Enter text to format here..." style="width:100%; min-height:280px; padding:12px; border:none; resize:vertical; background:transparent; font-family:var(--font-sans); font-size:0.95rem; line-height:1.6;"></textarea>
          </div>
          
          <div class="glass-card" style="padding:20px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:12px;">
            <h4>Format Options</h4>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <button class="btn-secondary trans-btn" data-action="upper">UPPERCASE</button>
              <button class="btn-secondary trans-btn" data-action="lower">lowercase</button>
              <button class="btn-secondary trans-btn" data-action="slug">URL Slugify</button>
              <button class="btn-secondary trans-btn" data-action="strip-spaces">Strip Spaces</button>
              <button class="btn-secondary trans-btn" data-action="remove-dup">Strip Duplicates</button>
              <button class="btn-secondary trans-btn" data-action="sort-lines">Sort Lines</button>
            </div>
            
            <button class="btn-primary" id="trans-copy" style="justify-content:center; margin-top:20px;">
              <i data-lucide="copy"></i> Copy Result
            </button>
          </div>
        </div>
      `,
      init: () => {
        const input = document.getElementById("trans-input");
        const copyBtn = document.getElementById("trans-copy");

        const actionHandlers = {
          "upper": (val) => val.toUpperCase(),
          "lower": (val) => val.toLowerCase(),
          "slug": (val) => val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
          "strip-spaces": (val) => val.replace(/\s+/g, " ").trim(),
          "remove-dup": (val) => {
            const lines = val.split("\n");
            return [...new Set(lines)].join("\n");
          },
          "sort-lines": (val) => {
            const lines = val.split("\n");
            return lines.sort().join("\n");
          }
        };

        document.querySelectorAll(".trans-btn").forEach(btn => {
          btn.onclick = () => {
            const action = btn.dataset.action;
            const handler = actionHandlers[action];
            if (handler && input.value) {
              input.value = handler(input.value);
              App.showToast(`Applied ${btn.innerText}!`, "success");
            }
          };
        });

        copyBtn.onclick = () => {
          if (!input.value) return;
          navigator.clipboard.writeText(input.value);
          App.showToast("Copied to clipboard!", "success");
        };
      }
    }
  }
};
