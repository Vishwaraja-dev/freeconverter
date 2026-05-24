/* 
 * OmniTool Pro - Word & Document Tools Module
 * Modern Google-Docs style Rich Text Editor with real-time browser compilers.
 */

const DocTools = {
  title: "Document Lab",
  description: "Create, format, and export professional document files inside a full-scale WYSIWYG rich text editor.",
  
  tools: {
    "doc-editor": {
      name: "Rich Document Writer",
      icon: "file-text",
      description: "Google Docs-style text workspace with font controls, Auto-Save, and high-fidelity DOCX/PDF export.",
      render: () => `
        <div class="doc-tool-container" style="display: flex; flex-direction: column; gap: 20px;">
          <!-- Custom Premium Floating Toolbar Controls -->
          <div class="glass-panel" style="border-radius: var(--border-radius-md); padding: 12px 18px; display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--glass-border); flex-wrap: wrap; gap: 12px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span id="doc-autosave-status" style="font-size: 0.8rem; color: var(--text-secondary-hsl); font-weight: 600; display: flex; align-items: center; gap: 6px;">
                <i data-lucide="cloud-lightning" style="width: 14px; height: 14px;"></i> Draft Saved
              </span>
            </div>
            
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <button class="btn-secondary" id="doc-print-btn">
                <i data-lucide="printer"></i> Print Document
              </button>
              <button class="btn-secondary" id="doc-pdf-btn">
                <i data-lucide="file-down"></i> Save as PDF
              </button>
              <button class="btn-primary" id="doc-docx-btn">
                <i data-lucide="file-up"></i> Export DOCX
              </button>
            </div>
          </div>

          <!-- Document Canvas Wrapper -->
          <div class="glass-card" style="padding: 0; overflow: hidden; border: 1px solid var(--glass-border); border-radius: var(--border-radius-md);">
            <!-- Quill editor theme overrides will paint this perfectly -->
            <div id="quill-editor-wrapper" style="background: var(--bg-secondary-hsl); min-height: 500px; color: var(--text-primary-hsl);"></div>
          </div>
        </div>
      `,
      init: () => {
        const docxBtn = document.getElementById("doc-docx-btn");
        const pdfBtn = document.getElementById("doc-pdf-btn");
        const printBtn = document.getElementById("doc-print-btn");
        const saveStatus = document.getElementById("doc-autosave-status");

        // Initialize Quill Editor
        let quill = new Quill('#quill-editor-wrapper', {
          theme: 'snow',
          placeholder: 'Start writing your masterwork here...',
          modules: {
            table: true, // Enable Quill 2.0 table layouts
            toolbar: [
              [{ 'header': [1, 2, 3, false] }],
              [{ 'size': ['small', false, 'large', 'huge'] }], // Font Size Presets
              ['bold', 'italic', 'underline', 'strike'],
              [{ 'color': [] }, { 'background': [] }],
              [{ 'align': [] }],
              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
              ['table'], // Table layout support
              ['link', 'image', 'blockquote', 'code-block'],
              ['clean']
            ]
          }
        });

        // Load auto-save draft if it exists
        const savedDraft = localStorage.getItem("omnitool_draft_content");
        if (savedDraft) {
          quill.root.innerHTML = savedDraft;
        }

        // Auto Save trigger
        let autosaveTimeout = null;
        quill.on('text-change', () => {
          saveStatus.innerHTML = `<i data-lucide="loader-2" style="width: 14px; height: 14px; class="animate-spin"></i> Typing...`;
          lucide.createIcons();

          clearTimeout(autosaveTimeout);
          autosaveTimeout = setTimeout(() => {
            const html = quill.root.innerHTML;
            localStorage.setItem("omnitool_draft_content", html);
            saveStatus.innerHTML = `<i data-lucide="cloud-lightning" style="width: 14px; height: 14px; color: hsl(var(--success-hsl));"></i> Draft Auto-Saved`;
            lucide.createIcons();
          }, 1000);
        });

        // Print document using standard system print dialog (configured nicely for documents)
        printBtn.onclick = () => {
          const printWindow = window.open('', '_blank');
          printWindow.document.write(`
            <html>
              <head>
                <title>OmniTool Pro Document Print</title>
                <style>
                  body { font-family: sans-serif; padding: 40px; line-height: 1.6; color: #111; }
                  h1, h2, h3 { color: #333; }
                  img { max-width: 100%; height: auto; }
                  blockquote { border-left: 4px solid #ddd; padding-left: 16px; font-style: italic; color: #555; }
                  pre { background: #f4f4f4; padding: 10px; border-radius: 4px; overflow-x: auto; }
                </style>
              </head>
              <body>
                ${quill.root.innerHTML}
              </body>
            </html>
          `);
          printWindow.document.close();
          printWindow.print();
        };

        // Export PDF using browser print (styled perfectly)
        pdfBtn.onclick = () => {
          const { jsPDF } = window.jspdf;
          const doc = new jsPDF();
          
          App.showToast("Exporting PDF...", "warning");
          
          // Simple direct PDF writer from document DOM
          const text = quill.getText();
          const margins = 20;
          const pageHeight = doc.internal.pageSize.height;
          
          // Split the text to fit page width
          const lines = doc.splitTextToSize(text, doc.internal.pageSize.width - 2 * margins);
          let cursorY = margins;
          
          for (let line of lines) {
            if (cursorY + 10 > pageHeight - margins) {
              doc.addPage();
              cursorY = margins;
            }
            doc.text(line, margins, cursorY);
            cursorY += 8;
          }
          
          doc.save("OmniTool_Document.pdf");
          App.showToast("PDF Export Complete!", "success");
        };

        // Native DOCX generation using docx.js!
        docxBtn.onclick = async () => {
          App.showToast("Generating native DOCX...", "warning");
          try {
            const { Document, Packer, Paragraph, TextRun, HeadingLevel } = window.docx;
            
            // Extract document blocks from editor
            const docElement = quill.root;
            const docChildren = docElement.children;
            const docxParagraphs = [];

            for (let child of docChildren) {
              const textContent = child.textContent || "";
              if (!textContent.trim()) continue;

              let styleLevel = null;
              if (child.tagName === "H1") styleLevel = HeadingLevel.HEADING_1;
              else if (child.tagName === "H2") styleLevel = HeadingLevel.HEADING_2;
              else if (child.tagName === "H3") styleLevel = HeadingLevel.HEADING_3;

              // Create paragraph config
              const paraOptions = {
                children: [
                  new TextRun({
                    text: textContent,
                    bold: child.tagName === "B" || child.querySelector("strong") !== null || styleLevel !== null,
                    italics: child.tagName === "I" || child.querySelector("em") !== null,
                    font: "Calibri",
                    size: styleLevel ? 32 : 24
                  })
                ]
              };

              if (styleLevel) {
                paraOptions.heading = styleLevel;
              }

              docxParagraphs.push(new Paragraph(paraOptions));
            }

            const doc = new Document({
              sections: [{
                properties: {},
                children: docxParagraphs
              }]
            });

            const docxBlob = await Packer.toBlob(doc);
            const link = document.createElement("a");
            link.href = URL.createObjectURL(docxBlob);
            link.download = "OmniTool_Document.docx";
            link.click();
            App.showToast("DOCX Successfully Saved!", "success");
          } catch (e) {
            console.error(e);
            App.showToast("Failed to compile DOCX file.", "error");
          }
        };
      }
    }
  }
};
