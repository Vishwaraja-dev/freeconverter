/* 
 * OmniTool Pro - Developer Tools Module
 * High-performance browser formatters, JWT decoders, preview frames, and code builders.
 */

const DevTools = {
  title: "Dev Playground",
  description: "Format JSON, decode JWT payloads, preview live HTML, test regex models, and compile color gradients in your browser.",
  
  tools: {
    "dev-json": {
      name: "JSON Formatter & Minifier",
      icon: "braces",
      description: "Validate, beautify, indent, or compress JSON files with syntax highlighting.",
      render: () => `
        <div class="dev-tool-container" style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
          <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:12px;">
            <h5 style="margin-bottom:4px;">Raw JSON Input</h5>
            <textarea id="json-input" placeholder='{"key":"value","array":[1,2,3]}' style="width:100%; min-height:280px; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg); font-family:var(--font-mono); font-size:0.85rem; resize:vertical;"></textarea>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn-secondary" id="json-beautify-2">Format (2 Spaces)</button>
              <button class="btn-secondary" id="json-beautify-4">Format (4 Spaces)</button>
              <button class="btn-secondary" id="json-minify">Minify JSON</button>
            </div>
          </div>
          
          <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <h5>Processed Result</h5>
              <button class="btn-primary" id="json-copy-btn"><i data-lucide="copy"></i> Copy</button>
            </div>
            <textarea id="json-output" readonly placeholder="Output will appear here..." style="width:100%; min-height:280px; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl)); font-family:var(--font-mono); font-size:0.85rem; color:#34d399; resize:vertical;"></textarea>
            <div id="json-status" style="font-size:0.8rem; font-weight:600; padding:6px 12px; border-radius:4px; display:none;"></div>
          </div>
        </div>
      `,
      init: () => {
        const input = document.getElementById("json-input");
        const output = document.getElementById("json-output");
        
        const b2 = document.getElementById("json-beautify-2");
        const b4 = document.getElementById("json-beautify-4");
        const minBtn = document.getElementById("json-minify");
        
        const copyBtn = document.getElementById("json-copy-btn");
        const status = document.getElementById("json-status");

        function processJSON(spaces) {
          status.style.display = "none";
          const raw = input.value.trim();
          if(!raw) return;

          try {
            const parsed = JSON.parse(raw);
            const formatted = spaces ? JSON.stringify(parsed, null, spaces) : JSON.stringify(parsed);
            
            output.value = formatted;
            status.style.cssText = "display:block; background:rgba(16, 185, 129, 0.15); color:#34d399;";
            status.innerText = "✓ Valid JSON";
          } catch (err) {
            output.value = "";
            status.style.cssText = "display:block; background:rgba(239, 68, 68, 0.15); color:#f87171;";
            status.innerText = `✗ Invalid JSON: ${err.message}`;
          }
        }

        b2.onclick = () => processJSON(2);
        b4.onclick = () => processJSON(4);
        minBtn.onclick = () => processJSON(null);

        copyBtn.onclick = () => {
          if (!output.value) return;
          navigator.clipboard.writeText(output.value);
          App.showToast("JSON copied!", "success");
        };
      }
    },

    "dev-jwt": {
      name: "JWT Decoder",
      icon: "terminal",
      description: "Deconstruct JSON Web Tokens (JWT) into structured header, payload, and signatures.",
      render: () => `
        <div class="dev-tool-container" style="display:flex; flex-direction:column; gap:20px;">
          <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl);">
            <h5 style="margin-bottom:8px;">Enter JWT Token</h5>
            <input type="text" id="jwt-input" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." style="width:100%; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg); font-family:var(--font-mono); font-size:0.85rem;">
          </div>
          
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
            <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl);">
              <h5 style="margin-bottom:8px; color:#f87171;">Header (Decoded)</h5>
              <pre id="jwt-header" style="padding:12px; background:hsl(var(--bg-primary-hsl)); border-radius:var(--border-radius-sm); font-family:var(--font-mono); font-size:0.8rem; min-height:100px; color:#f87171; overflow-x:auto;">{}</pre>
            </div>
            <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl);">
              <h5 style="margin-bottom:8px; color:#38bdf8;">Payload (Decoded)</h5>
              <pre id="jwt-payload" style="padding:12px; background:hsl(var(--bg-primary-hsl)); border-radius:var(--border-radius-sm); font-family:var(--font-mono); font-size:0.8rem; min-height:100px; color:#38bdf8; overflow-x:auto;">{}</pre>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const input = document.getElementById("jwt-input");
        const headerPre = document.getElementById("jwt-header");
        const payloadPre = document.getElementById("jwt-payload");

        input.oninput = () => {
          const val = input.value.trim();
          if(!val) {
            headerPre.innerText = "{}";
            payloadPre.innerText = "{}";
            return;
          }

          const parts = val.split(".");
          if (parts.length < 2) {
            headerPre.innerText = "Invalid JWT structure (Must have header & payload segments)";
            payloadPre.innerText = "{}";
            return;
          }

          try {
            // Helper to decode Base64Url
            const base64UrlDecode = (str) => {
              let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
              while (base64.length % 4) base64 += "=";
              return decodeURIComponent(atob(base64).split("").map((c) => {
                return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
              }).join(""));
            };

            const headerDecoded = JSON.parse(base64UrlDecode(parts[0]));
            const payloadDecoded = JSON.parse(base64UrlDecode(parts[1]));

            headerPre.innerText = JSON.stringify(headerDecoded, null, 2);
            payloadPre.innerText = JSON.stringify(payloadDecoded, null, 2);
          } catch (e) {
            headerPre.innerText = `Error decoding token segments: ${e.message}`;
            payloadPre.innerText = "{}";
          }
        };
      }
    },

    "dev-html": {
      name: "HTML Live Sandbox",
      icon: "layout",
      description: "Compile and render raw HTML5, CSS3, and JavaScript layouts instantly in a sandboxed iframe.",
      render: () => `
        <div class="dev-tool-container" style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
          <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <h5>Code Sandbox Workspace</h5>
              <button class="btn-secondary" id="html-reset-btn">Load Demo</button>
            </div>
            <textarea id="html-editor" style="width:100%; min-height:300px; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg); font-family:var(--font-mono); font-size:0.85rem; resize:vertical;"></textarea>
          </div>
          
          <div class="glass-card" style="padding:16px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:12px;">
            <h5>Live Sandbox Render (iframe)</h5>
            <div style="width:100%; flex:1; min-height:300px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); overflow:hidden; background:white;">
              <iframe id="html-preview-frame" sandbox="allow-scripts" style="width:100%; height:100%; border:none;"></iframe>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const editor = document.getElementById("html-editor");
        const iframe = document.getElementById("html-preview-frame");
        const resetBtn = document.getElementById("html-reset-btn");

        const sampleCode = `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: system-ui, sans-serif;
      text-align: center;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      height: 90vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      margin: 0;
    }
    h1 { color: #4f46e5; margin-bottom: 8px; }
    p { color: #4b5563; }
    button {
      padding: 10px 20px;
      background: #4f46e5;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
      margin-top: 16px;
    }
    button:hover { background: #4338ca; }
  </style>
</head>
<body>
  <h1>OmniTool Live Preview!</h1>
  <p>Modify this HTML or style layout on the left to see hot reload changes.</p>
  <button onclick="alert('Hello from Sandbox!')">Click Me</button>
</body>
</html>`;

        function updatePreview() {
          const doc = iframe.contentDocument || iframe.contentWindow.document;
          doc.open();
          doc.write(editor.value);
          doc.close();
        }

        editor.oninput = updatePreview;
        resetBtn.onclick = () => {
          editor.value = sampleCode;
          updatePreview();
        };

        editor.value = sampleCode;
        updatePreview();
      }
    },

    "dev-gradient": {
      name: "CSS Gradient Generator",
      icon: "sliders",
      description: "Build beautiful dual-tone HSL gradients, customize angles, and copy styled CSS code block tokens.",
      render: () => `
        <div class="dev-tool-container" style="max-width:550px; margin:0 auto;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px;">
            <h4>Build Gradients</h4>
            
            <div id="grad-preview" style="width:100%; height:140px; border-radius:var(--border-radius-sm); border:1px solid var(--border-hsl); background: linear-gradient(135deg, #6366f1, #a78bfa);"></div>
            
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Start Color</label>
                <input type="color" id="grad-c1" value="#6366f1" style="width:100%; height:42px; padding:4px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">End Color</label>
                <input type="color" id="grad-c2" value="#a78bfa" style="width:100%; height:42px; padding:4px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>
            </div>

            <div>
              <label style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; margin-bottom:8px;">
                <span>Angle</span>
                <span id="grad-angle-val">135&deg;</span>
              </label>
              <input type="range" id="grad-angle" min="0" max="360" value="135" style="width:100%;">
            </div>

            <div style="background:hsl(var(--bg-primary-hsl)); padding:12px; border-radius:var(--border-radius-sm); border:1px solid var(--border-hsl); font-family:var(--font-mono); font-size:0.8rem; word-break:break-all; text-align:center;" id="grad-css-text">
              background: linear-gradient(135deg, #6366f1, #a78bfa);
            </div>
            
            <button class="btn-primary" id="grad-copy-btn" style="justify-content:center; width:100%;">
              <i data-lucide="copy"></i> Copy CSS Token
            </button>
          </div>
        </div>
      `,
      init: () => {
        const c1 = document.getElementById("grad-c1");
        const c2 = document.getElementById("grad-c2");
        const angle = document.getElementById("grad-angle");
        const angleVal = document.getElementById("grad-angle-val");
        const preview = document.getElementById("grad-preview");
        const cssText = document.getElementById("grad-css-text");
        const copyBtn = document.getElementById("grad-copy-btn");

        function updateGradient() {
          const deg = angle.value;
          angleVal.innerHTML = `${deg}&deg;`;
          
          const gradient = `linear-gradient(${deg}deg, ${c1.value}, ${c2.value})`;
          preview.style.background = gradient;
          
          const code = `background: ${gradient};`;
          cssText.innerText = code;
        }

        c1.oninput = updateGradient;
        c2.oninput = updateGradient;
        angle.oninput = updateGradient;

        copyBtn.onclick = () => {
          navigator.clipboard.writeText(cssText.innerText);
          App.showToast("Gradient CSS copied!", "success");
        };

        updateGradient();
      }
    }
  }
};
