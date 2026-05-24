/* 
 * OmniTool Pro - Core Application Module
 * Unified SPA router, global state, theme engines, instant searches, and visual helpers.
 */

// Index all tools for instant dynamic searches, categorization, and routing
const ALL_TOOLS = [
  // PDF Section
  { id: "pdf-merge", name: "Merge PDF", description: "Combine multiple PDF documents into a single file in your preferred order.", category: "pdf", icon: "copy", badge: "Popular" },
  { id: "pdf-split", name: "Split PDF", description: "Extract specific pages or page ranges from a PDF document into a separate file.", category: "pdf", icon: "scissors" },
  { id: "pdf-compress", name: "Compress PDF", description: "Compress PDF sizes secure and fast in-browser by optimizing page asset scales.", category: "pdf", icon: "minimize" },
  { id: "jpg-to-pdf", name: "JPG to PDF", description: "Convert JPG, PNG, and WebP images into a single professional PDF document.", category: "pdf", icon: "image" },
  { id: "pdf-to-image", name: "PDF to Image", description: "Extract pages of a PDF document as high-quality independent images.", category: "pdf", icon: "file-image", badge: "New" },
  { id: "pdf-rotate", name: "Rotate PDF Pages", description: "Rotate pages of a PDF document 90, 180, or 270 degrees in-browser.", category: "pdf", icon: "rotate-cw" },
  { id: "pdf-rearrange", name: "Rearrange PDF Pages", description: "Change the layout ordering of pages in a PDF document visually.", category: "pdf", icon: "grid", badge: "Popular" },
  { id: "pdf-watermark", name: "Add Watermark", description: "Secure overlay of custom text stamp/watermark on all pages of a PDF document.", category: "pdf", icon: "stamp" },
  { id: "pdf-preview", name: "PDF Preview", description: "View pages of a PDF document in a high-fidelity glassmorphic interactive reader.", category: "pdf", icon: "eye" },
  { id: "pdf-add-text", name: "Add Text to PDF", description: "Overlay customized rich text tags onto pages of a PDF document.", category: "pdf", icon: "type" },
  { id: "pdf-highlight", name: "Highlight PDF", description: "Apply highlighted markup regions or semitransparent filters to PDF pages.", category: "pdf", icon: "highlighter" },
  { id: "pdf-sign", name: "Draw/Sign PDF", description: "Draw signature sketches or embed logo signatures securely on PDF pages.", category: "pdf", icon: "pen-tool" },
  { id: "pdf-fill-form", name: "Fill PDF Forms", description: "Interactively fill out forms, text inputs, and checkboxes inside form-enabled PDFs.", category: "pdf", icon: "check-square", badge: "New" },
  { id: "pdf-delete-page", name: "Delete PDF Pages", description: "Prune document sizes by stripping out unwanted pages from a PDF.", category: "pdf", icon: "trash-2" },

  
  // Word Section
  { id: "doc-editor", name: "Rich Document Writer", description: "Google Docs-style text workspace with font controls, Auto-Save, and high-fidelity DOCX/PDF export.", category: "doc", icon: "file-text", badge: "New" },
  
  // Image Section
  { id: "image-compressor", name: "Compress & Convert", description: "Compress image file sizes or convert formats (PNG, JPG, WebP) in real-time.", category: "image", icon: "minimize", badge: "Popular" },
  { id: "image-crop", name: "Crop Image", description: "Interactive smart cropping box to align and cut images precisely.", category: "image", icon: "crop" },
  { id: "image-filters", name: "Photo Filter Lab", description: "Apply modern CSS filters like blur, brightness, contrast, grayscale, and sepia instantly.", category: "image", icon: "sliders" },
  { id: "image-qr", name: "QR Code Generator", description: "Instantly convert links, passwords, or custom text blocks into highly compatible vector QR Codes.", category: "image", icon: "qr-code" },

  // Calculator Section
  { id: "calc-emi", name: "EMI Calculator", description: "Analyze monthly repayments, interest weightings, and amortization splits.", category: "calc", icon: "dollar-sign", badge: "Popular" },
  { id: "calc-bmi", name: "BMI Calculator", description: "Quick calculations of Body Mass Index, health brackets, and recommendations.", category: "calc", icon: "user" },
  { id: "calc-age", name: "Age Calculator", description: "Find the exact difference between your birthday and today in years, days, hours, and seconds.", category: "calc", icon: "calendar" },
  { id: "calc-gst", name: "GST Calculator", description: "Calculate GST inclusive/exclusive prices and tax breakdowns instantly.", category: "calc", icon: "receipt" },
  { id: "calc-percentage", name: "Percentage Calculator", description: "Solve % of number, percentage change, and reverse percentage in one click.", category: "calc", icon: "percent" },
  { id: "calc-loan", name: "Loan Calculator", description: "Full amortization schedule with monthly breakdown for any loan.", category: "calc", icon: "credit-card" },
  { id: "calc-discount", name: "Discount Calculator", description: "Find sale price, saved amount, and discount % for any product.", category: "calc", icon: "tag" },
  { id: "calc-currency", name: "Currency Converter", description: "Convert between 30+ major world currencies using live static rates.", category: "calc", icon: "currency", badge: "New" },
  { id: "calc-sip", name: "SIP Calculator", description: "Estimate returns and future compound values of mutual fund SIP portfolios.", category: "calc", icon: "trending-up" },
  { id: "calc-unit", name: "Unit Converter", description: "Convert length, weight, temperature, area, speed, and data units instantly.", category: "calc", icon: "ruler" },

  // Text Section
  { id: "text-counter", name: "Word & Character Counter", description: "Count characters, sentences, lines, reading time, and detailed paragraphs instantly.", category: "text", icon: "file-text" },
  { id: "text-compare", name: "Text Diff Checker", description: "Compare two text documents side-by-side and highlight additions/deletions.", category: "text", icon: "columns", badge: "New" },
  { id: "text-password", name: "Password Architect", description: "Secure locally calculated strong passwords with variable lengths and character sets.", category: "text", icon: "key" },
  { id: "text-transformers", name: "Transformations Utility", description: "Quickly convert cases, sort lines, strip duplicate spaces, and generate slugs.", category: "text", icon: "repeat" },

  // Developer Section
  { id: "dev-json", name: "JSON Formatter & Minifier", description: "Validate, beautify, indent, or compress JSON files with syntax highlighting.", category: "dev", icon: "braces", badge: "Popular" },
  { id: "dev-jwt", name: "JWT Decoder", description: "Deconstruct JSON Web Tokens (JWT) into structured header, payload, and signatures.", category: "dev", icon: "terminal" },
  { id: "dev-html", name: "HTML Live Sandbox", description: "Compile and render raw HTML5, CSS3, and JavaScript layouts instantly in a sandboxed iframe.", category: "dev", icon: "layout", badge: "New" },
  { id: "dev-gradient", name: "CSS Gradient Generator", description: "Build beautiful dual-tone HSL gradients, customize angles, and copy styled CSS code block tokens.", category: "dev", icon: "sliders" }
];

const App = {
  activeToolId: null,
  favorites: [],

  init: () => {
    App.loadTheme();
    App.loadFavorites();
    App.bindGlobalEvents();
    App.renderDirectory();
    App.handleRouting();
    App.animateStats();
  },

  // --- THEME MANAGEMENT ---
  loadTheme: () => {
    const savedTheme = localStorage.getItem("omnitool_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    App.updateThemeIcon(savedTheme);
  },

  toggleTheme: () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("omnitool_theme", nextTheme);
    App.updateThemeIcon(nextTheme);
    App.showToast(`Switched to ${nextTheme} mode!`, "success");
  },

  updateThemeIcon: (theme) => {
    const sunIcon = document.querySelector(".theme-icon-light");
    const moonIcon = document.querySelector(".theme-icon-dark");
    if (theme === "dark") {
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
    } else {
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
    }
  },

  // --- FAVORITES SYSTEM ---
  loadFavorites: () => {
    try {
      App.favorites = JSON.parse(localStorage.getItem("omnitool_favorites")) || [];
      App.renderFavoritesSidebar();
    } catch (e) {
      App.favorites = [];
    }
  },

  toggleFavorite: (toolId) => {
    const idx = App.favorites.indexOf(toolId);
    if (idx === -1) {
      App.favorites.push(toolId);
      App.showToast("Added to Favorites!", "success");
    } else {
      App.favorites.splice(idx, 1);
      App.showToast("Removed from Favorites", "warning");
    }
    localStorage.setItem("omnitool_favorites", JSON.stringify(App.favorites));
    App.renderFavoritesSidebar();
    App.updateActiveFavBtnState();
  },

  renderFavoritesSidebar: () => {
    const container = document.getElementById("sidebar-favorites-list");
    if (App.favorites.length === 0) {
      container.innerHTML = `<div style="font-size: 0.8rem; color: var(--text-secondary-hsl); padding-left: 12px; font-style: italic;">No favorites added yet.</div>`;
      return;
    }
    
    container.innerHTML = App.favorites.map(favId => {
      const tool = ALL_TOOLS.find(t => t.id === favId);
      if(!tool) return "";
      return `
        <a href="#workspace?tool=${tool.id}" class="sidebar-nav-item" style="padding: 6px 12px; font-size: 0.85rem;">
          <i data-lucide="${tool.icon}" style="width: 14px; height: 14px;"></i>
          <span>${tool.name}</span>
        </a>
      `;
    }).join("");
    lucide.createIcons();
  },

  updateActiveFavBtnState: () => {
    const btn = document.getElementById("active-tool-fav-btn");
    if (!App.activeToolId) {
      btn.style.display = "none";
      return;
    }
    btn.style.display = "inline-flex";
    const isFav = App.favorites.includes(App.activeToolId);
    if (isFav) {
      btn.classList.add("active");
      btn.querySelector("span").innerText = "Favorited";
      btn.querySelector("i").style.fill = "#f59e0b";
      btn.querySelector("i").style.stroke = "#f59e0b";
    } else {
      btn.classList.remove("active");
      btn.querySelector("span").innerText = "Favorite";
      btn.querySelector("i").style.fill = "none";
      btn.querySelector("i").style.stroke = "currentColor";
    }
  },

  // --- DYNAMIC DIRECTORY RENDERING ---
  renderDirectory: (filterCat = "all", searchQuery = "") => {
    const container = document.getElementById("categories-container");
    container.innerHTML = "";

    const categories = {
      pdf: { name: "PDF Toolbox", icon: "file-plus", color: "indigo" },
      doc: { name: "Document Lab", icon: "file-text", color: "violet" },
      image: { name: "Image Studio", icon: "image", color: "emerald" },
      calc: { name: "Calculator Grid", icon: "calculator", color: "amber" },
      text: { name: "Text Alchemist", icon: "type", color: "sky" },
      dev: { name: "Dev Playground", icon: "terminal", color: "rose" }
    };

    let totalMatch = 0;

    for (let catKey in categories) {
      if (filterCat !== "all" && filterCat !== catKey) continue;

      // Filter tools belonging to this category
      const matchedTools = ALL_TOOLS.filter(t => {
        if (t.category !== catKey) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
        }
        return true;
      });

      if (matchedTools.length === 0) continue;
      totalMatch += matchedTools.length;

      const catInfo = categories[catKey];
      const catSec = document.createElement("div");
      catSec.className = "category-group";
      catSec.innerHTML = `
        <div class="category-group-header">
          <div class="category-icon"><i data-lucide="${catInfo.icon}"></i></div>
          <h2>${catInfo.name}</h2>
        </div>
        <div class="tools-grid">
          ${matchedTools.map(tool => `
            <div class="glass-card tool-card" onclick="location.hash='#workspace?tool=${tool.id}'">
              <div class="tool-card-head">
                <div class="tool-card-icon"><i data-lucide="${tool.icon}"></i></div>
                <button class="fav-btn ${App.favorites.includes(tool.id) ? 'active' : ''}" onclick="event.stopPropagation(); App.toggleFavorite('${tool.id}')">
                  <i data-lucide="star" style="${App.favorites.includes(tool.id) ? 'fill:#f59e0b; stroke:#f59e0b' : ''}"></i>
                </button>
              </div>
              <div class="tool-card-body">
                <h3>${tool.name}</h3>
                <p>${tool.description}</p>
              </div>
              <div class="tool-card-foot">
                <span class="tool-badge ${tool.badge ? tool.badge.toLowerCase() : ''}">${tool.badge || 'Free'}</span>
                <i data-lucide="arrow-right" class="tool-arrow"></i>
              </div>
            </div>
          `).join("")}
        </div>
      `;
      container.appendChild(catSec);
    }

    document.getElementById("total-tools-count").innerText = `Showing ${totalMatch} tools`;
    lucide.createIcons();
  },

  // --- SPA ROUTER & WORKSPACE ---
  handleRouting: () => {
    const hash = location.hash || "#";
    const landing = document.getElementById("landing-page");
    const workspace = document.getElementById("workspace-page");

    // Scrolled state reset
    window.scrollTo(0, 0);

    if (hash === "#" || !hash.startsWith("#workspace")) {
      landing.style.display = "block";
      workspace.style.display = "none";
      document.getElementById("launch-dashboard-btn").style.display = "inline-flex";
      return;
    }

    landing.style.display = "none";
    workspace.style.display = "block";
    document.getElementById("launch-dashboard-btn").style.display = "none";

    // Extract Query Parameters
    const queryStr = hash.split("?")[1] || "";
    const params = new URLSearchParams(queryStr);
    
    const toolId = params.get("tool");
    const catId = params.get("category");

    if (toolId) {
      App.loadTool(toolId);
    } else if (catId) {
      App.loadCategoryOverview(catId);
    } else {
      App.loadWorkspaceDefault();
    }
  },

  loadTool: (toolId) => {
    const toolMeta = ALL_TOOLS.find(t => t.id === toolId);
    if (!toolMeta) {
      App.loadWorkspaceDefault();
      return;
    }

    App.activeToolId = toolId;
    
    // Find target logic container
    let modules = [PDFTools, DocTools, ImageTools, CalcTools, TextTools, DevTools];
    let toolLogic = null;
    let categoryTitle = "";
    
    for (let mod of modules) {
      if (mod.tools[toolId]) {
        toolLogic = mod.tools[toolId];
        categoryTitle = mod.title;
        break;
      }
    }

    if (!toolLogic) {
      App.loadWorkspaceDefault();
      return;
    }

    // Update Headings
    document.getElementById("active-tool-title").innerText = toolLogic.name;
    document.getElementById("active-tool-description").innerText = toolLogic.description;
    
    const workspaceDeck = document.getElementById("active-tool-workspace");
    workspaceDeck.innerHTML = toolLogic.render();
    
    // Call custom initializer callback for binding events
    if (toolLogic.init) {
      toolLogic.init();
    }

    App.updateActiveFavBtnState();
    App.highlightSidebarItem(toolMeta.category);
    lucide.createIcons();
  },

  loadCategoryOverview: (catId) => {
    App.activeToolId = null;
    const workspaceDeck = document.getElementById("active-tool-workspace");
    
    const categories = {
      pdf: { title: "PDF Toolbox", desc: "Select specific PDF editors from the sub-menu grids." },
      doc: { title: "Document Lab", desc: "Open document editors and compose DOCX content." },
      image: { title: "Image Studio", desc: "Crop, resize, or generate memes with responsive filters." },
      calc: { title: "Calculator Grid", desc: "Load SIP charts, calculate loan EMIs, or review body BMIs." },
      text: { title: "Text Alchemist", desc: "Diff side-by-side files or generate secure hash keys." },
      dev: { title: "Dev Playground", desc: "Validate structured JSON and test standard regex patterns." }
    };

    const info = categories[catId] || { title: "OmniTool Workspace", desc: "Browse modular SaaS systems." };
    
    document.getElementById("active-tool-title").innerText = info.title;
    document.getElementById("active-tool-description").innerText = info.desc;
    
    // Generate a mini dashboard inside the workspace
    const catTools = ALL_TOOLS.filter(t => t.category === catId);
    
    workspaceDeck.innerHTML = `
      <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap:20px;">
        ${catTools.map(tool => `
          <div class="glass-card tool-card" onclick="location.hash='#workspace?tool=${tool.id}'" style="padding:16px;">
            <div class="tool-card-icon" style="width:36px; height:36px; margin-bottom:12px;"><i data-lucide="${tool.icon}"></i></div>
            <h4 style="margin-bottom:6px; font-size:1rem;">${tool.name}</h4>
            <p style="font-size:0.8rem; line-height:1.4; color:var(--text-secondary-hsl);">${tool.description}</p>
          </div>
        `).join("")}
      </div>
    `;
    
    App.updateActiveFavBtnState();
    App.highlightSidebarItem(catId);
    lucide.createIcons();
  },

  loadWorkspaceDefault: () => {
    App.activeToolId = null;
    document.getElementById("active-tool-title").innerText = "Welcome to Workspace";
    document.getElementById("active-tool-description").innerText = "Explore the toolbox libraries.";
    
    const workspaceDeck = document.getElementById("active-tool-workspace");
    workspaceDeck.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; min-height:400px; gap:20px; text-align:center;">
        <i data-lucide="layout-dashboard" style="width: 64px; height: 64px; color: hsl(var(--primary-hsl), 0.3);"></i>
        <h3>Select a Workspace Category</h3>
        <p style="color: var(--text-secondary-hsl); max-width: 420px;">Choose a toolbox from the sidebar navigation to launch in-browser sandbox operations.</p>
      </div>
    `;
    App.updateActiveFavBtnState();
    App.highlightSidebarItem(null);
    lucide.createIcons();
  },

  highlightSidebarItem: (catId) => {
    document.querySelectorAll(".sidebar-nav-item").forEach(item => {
      item.classList.remove("active");
    });
    if (catId) {
      const activeItem = document.querySelector(`[data-sidebar-cat="${catId}"]`);
      if(activeItem) activeItem.classList.add("active");
    }
  },

  // --- STATS ANIMATION ---
  animateStats: () => {
    const stats = document.querySelectorAll(".stat-number[data-count]");
    stats.forEach(stat => {
      const target = parseInt(stat.dataset.count);
      let count = 0;
      const speed = target / 50 || 1;
      
      const updateCount = () => {
        count = Math.min(target, count + speed);
        stat.innerText = target === 100 ? `${Math.round(count)}%` : `${Math.round(count)}+`;
        if (count < target) {
          requestAnimationFrame(updateCount);
        }
      };
      updateCount();
    });
  },

  // --- EVENT BINDINGS ---
  bindGlobalEvents: () => {
    // Scroll detection for Navbar glass
    window.addEventListener("scroll", () => {
      const nav = document.querySelector(".navbar");
      if (window.scrollY > 40) {
        nav.classList.add("scrolled");
      } else {
        nav.classList.remove("scrolled");
      }
    });

    // Hash router trigger
    window.addEventListener("hashchange", App.handleRouting);

    // Sidebar Collapsible action
    const sidebar = document.getElementById("dashboard-sidebar");
    const collapseBtn = document.getElementById("sidebar-collapse-btn");
    collapseBtn.onclick = () => {
      sidebar.classList.toggle("collapsed");
      const icon = collapseBtn.querySelector("i");
      if (sidebar.classList.contains("collapsed")) {
        icon.setAttribute("data-lucide", "chevron-right");
      } else {
        icon.setAttribute("data-lucide", "menu");
      }
      lucide.createIcons();
    };

    // Global theme toggle
    document.getElementById("theme-toggle").onclick = App.toggleTheme;

    // Search input filters
    const searchInput = document.getElementById("global-search");
    searchInput.oninput = () => {
      const q = searchInput.value.trim();
      const currentTab = document.querySelector(".filter-tab.active");
      const cat = currentTab ? currentTab.dataset.category : "all";
      App.renderDirectory(cat, q);
    };

    // Category Tabs click listeners
    const tabs = document.querySelectorAll(".filter-tab");
    tabs.forEach(tab => {
      tab.onclick = () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        
        const cat = tab.dataset.category;
        const q = searchInput.value.trim();
        App.renderDirectory(cat, q);
      };
    });

    // Favorites page navigation button
    document.getElementById("favorites-nav-btn").onclick = () => {
      location.hash = "#workspace";
      setTimeout(() => {
        App.loadWorkspaceDefault();
        App.showToast("Favorites listed in Collapsible Sidebar!", "success");
      }, 100);
    };

    // Active tool Favorites Toggle
    document.getElementById("active-tool-fav-btn").onclick = () => {
      if (App.activeToolId) {
        App.toggleFavorite(App.activeToolId);
      }
    };

    // Share tool links
    document.getElementById("active-tool-share-btn").onclick = () => {
      if (App.activeToolId) {
        const url = `${location.origin}${location.pathname}#workspace?tool=${App.activeToolId}`;
        navigator.clipboard.writeText(url);
        App.showToast("Shareable link copied to clipboard!", "success");
      }
    };

    // FAQ Accordion click
    document.querySelectorAll(".faq-question").forEach(q => {
      q.onclick = () => {
        const item = q.parentNode;
        item.classList.toggle("active");
      };
    });

    // Keyboard Shortcuts (Ctrl + K focuses search)
    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // Logo brand redirect
    document.getElementById("nav-logo").onclick = (e) => {
      e.preventDefault();
      location.hash = "";
    };
    document.getElementById("sidebar-home-btn").onclick = (e) => {
      e.preventDefault();
      location.hash = "";
    };
  },

  // --- TOAST NOTIFICATIONS DIALOG ---
  showToast: (message, type = "success") => {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "check-circle";
    if (type === "warning") icon = "alert-circle";
    else if (type === "error") icon = "x-circle";
    
    toast.innerHTML = `
      <i data-lucide="${icon}"></i>
      <span class="toast-message">${message}</span>
      <button class="toast-close"><i data-lucide="x" style="width:14px; height:14px;"></i></button>
    `;
    container.appendChild(toast);
    lucide.createIcons();

    // Remove event
    toast.querySelector(".toast-close").onclick = () => toast.remove();
    setTimeout(() => {
      toast.style.animation = "none"; // Stop entrance
      toast.remove();
    }, 4000);
  }
};

// Start the core engines
window.onload = () => {
  App.init();
};
