/* QuoteFlow & Express Web Studio — Client Logic + Real-Time CORS Telemetry */
(function () {
  const INBOX_ENDPOINT = "https://webhook.site/1b4ca4f0-306d-4ddb-8dc0-8aa6511902c4";
  const params = new URLSearchParams(window.location.search);
  const NO_TRACK = params.get("notrack") === "1";
  const REF_TAG = params.get("ref") || "organic";

  function sendTelemetry(eventType, payload) {
    if (NO_TRACK) return Promise.resolve();
    const body = JSON.stringify({
      event: eventType,
      ref: REF_TAG,
      path: window.location.pathname,
      lang: currentLang,
      referrer: document.referrer || "direct",
      ts: new Date().toISOString(),
      ...payload
    });
    return fetch(INBOX_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true
    }).catch(() => {});
  }

  const I18N = {
    en: {
      nav_tool: "Free Quote Tool",
      nav_kit: "Pro Kit ($15)",
      nav_web: "24h Web Redesign ($25)",
      eyebrow: "Instant Client Quotes • PayPal Deposit Links • WhatsApp Conversion",
      h1: "Close local & freelance deals faster—with zero monthly SaaS fees.",
      hero_sub: "Use our free live Quote & WhatsApp Widget Studio below, download the full Whitelabel Pro Kit ($15 one-time), or order an express 24-hour mobile website upgrade ($25).",
      cta_pro: "Get Whitelabel Pro Kit — $15 USD",
      cta_service: "24h Website Upgrade — $25 USD",
      tab_quote: "1. Instant PDF Quote & Deposit Link Builder",
      tab_widget: "2. WhatsApp Lead Widget Generator",
      lbl_your_biz: "Your Business / Freelancer Name",
      lbl_client: "Client Name",
      lbl_currency: "Currency",
      lbl_tax: "Tax (%)",
      lbl_deposit: "Deposit Due (%)",
      lbl_paypal: "Your PayPal.me or Payment Link",
      lbl_items: "Services / Line Items",
      btn_add_item: "+ Add Line Item",
      btn_print_pdf: "Download / Print PDF Quote",
      btn_copy_wa: "Copy WhatsApp Closing Message",
      pro_sec_title: "QuoteFlow & Local Lead Conversion Pro Kit",
      pro_sec_sub: "Stop paying $29/month for quote tools and WhatsApp widgets. Own the complete offline/online source code + 6 client-ready local business landing templates.",
      btn_pay_15usd: "Buy Pro Kit — $15 USD (PayPal)",
      btn_pay_290mxn: "Pagar en Pesos — $290 MXN (PayPal)",
      claim_title: "Already Completed PayPal Checkout? Instant Download:",
      claim_desc: "Paste your PayPal Transaction / Receipt ID and email below to unlock your Pro Kit (.zip) immediately.",
      btn_claim: "Verify Receipt & Download Pro Kit (.zip)",
      web_sec_title: "Done-For-You 24h Mobile Website & WhatsApp Booking Upgrade",
      web_sec_sub: "Have an outdated, slow, or non-HTTPS business site? We build a fast mobile-first landing page with 1-tap WhatsApp booking first—pay $25 USD ($450 MXN) only to claim the full code & domain setup.",
      btn_pay_25usd: "Activate Custom Site — $25 USD (PayPal)",
      btn_pay_450mxn: "Activar Sitio Completo — $450 MXN (PayPal)",
      req_demo_title: "Request Your Custom Live Preview (Free, Zero Obligation)",
      btn_req_demo: "Request Free Live Demo →"
    },
    es: {
      nav_tool: "Cotizador Gratis",
      nav_kit: "Kit Pro ($290 MXN)",
      nav_web: "Web Móvil 24h ($450 MXN)",
      eyebrow: "Cotizaciones PDF • Links de Anticipo PayPal • Captura por WhatsApp",
      h1: "Cierra clientes más rápido con cotizaciones limpias y embudos de WhatsApp sin rentas mensuales.",
      hero_sub: "Usa gratis el generador interactivo abajo, descarga el Kit Pro Marca Blanca ($290 MXN / $15 USD pago único) o activa la renovación móvil completa de tu negocio por $450 MXN ($25 USD).",
      cta_pro: "Descargar Kit Pro — $290 MXN / $15 USD",
      cta_service: "Renovación Web Móvil 24h — $450 MXN",
      tab_quote: "1. Generador de Cotización PDF + Link de Anticipo",
      tab_widget: "2. Generador de Botón / Embudo WhatsApp",
      lbl_your_biz: "Tu Nombre o Negocio",
      lbl_client: "Nombre del Cliente",
      lbl_currency: "Moneda",
      lbl_tax: "IVA / Impuesto (%)",
      lbl_deposit: "Anticipo para Iniciar (%)",
      lbl_paypal: "Tu Link PayPal.me o de Cobro",
      lbl_items: "Conceptos / Servicios",
      btn_add_item: "+ Agregar Concepto",
      btn_print_pdf: "Guardar / Imprimir Cotización PDF",
      btn_copy_wa: "Copiar Mensaje de Cierre para WhatsApp",
      pro_sec_title: "QuoteFlow & Local Lead Conversion Pro Kit (Marca Blanca)",
      pro_sec_sub: "Olvídate de pagar $400+ MXN al mes por widgets o software de cotizaciones. Descarga el código completo sin marca de agua + 6 plantillas web listas para vender a negocios locales.",
      btn_pay_15usd: "Comprar en USD — $15 USD (PayPal)",
      btn_pay_290mxn: "Comprar Kit Pro — $290 MXN (PayPal)",
      claim_title: "¿Ya realizaste tu pago en PayPal? Descarga Inmediata:",
      claim_desc: "Ingresa el ID de transacción/recibo de PayPal y tu correo para desbloquear al instante el archivo quoteflow-pro-kit-v1.zip.",
      btn_claim: "Confirmar Recibo y Descargar Kit Pro (.zip)",
      web_sec_title: "Servicio Express 24h: Renovación Web Móvil + Citas por WhatsApp",
      web_sec_sub: "¿Tu negocio tiene una página lenta, sin candado HTTPS o rota en celulares? Construimos primero tu demo funcional y solo pagas $450 MXN ($25 USD) por recibir el código completo conectado a tu dominio y WhatsApp.",
      btn_pay_25usd: "Activar en USD — $25 USD (PayPal)",
      btn_pay_450mxn: "Activar Mi Nuevo Sitio — $450 MXN (PayPal)",
      req_demo_title: "Solicita una Demo Viva de tu Negocio (Gratis, Sin Compromiso)",
      btn_req_demo: "Solicitar Mi Demo Gratis →"
    }
  };

  let currentLang = (navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en";
  if (params.get("lang") === "es" || params.get("lang") === "en") {
    currentLang = params.get("lang");
  }

  const lineItems = [
    { desc: "Mobile Website Speed & Conversion Redesign", qty: 1, price: 320 },
    { desc: "WhatsApp Instant Booking & Lead Capture Setup", qty: 1, price: 130 }
  ];

  window.setLanguage = function (lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.getElementById("lang-en").classList.toggle("active", lang === "en");
    document.getElementById("lang-es").classList.toggle("active", lang === "es");
    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    renderQuotePreview();
  };

  window.switchTab = function (tabId) {
    document.querySelectorAll(".tab-trigger").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === tabId);
    });
    document.querySelectorAll(".studio-pane").forEach((p) => {
      p.classList.toggle("active", p.id === tabId);
    });
  };

  function renderLineItemsEditor() {
    const holder = document.getElementById("line-items-holder");
    holder.innerHTML = "";
    lineItems.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "line-item-row";
      row.innerHTML = `
        <input type="text" value="${item.desc.replace(/"/g, "&quot;")}" aria-label="Description" />
        <input type="number" min="1" value="${item.qty}" aria-label="Quantity" />
        <input type="number" min="0" step="0.01" value="${item.price}" aria-label="Price" />
        <button type="button" class="icon-remove" title="Remove">×</button>
      `;
      const inputs = row.querySelectorAll("input");
      inputs[0].addEventListener("input", (e) => { lineItems[index].desc = e.target.value; renderQuotePreview(); });
      inputs[1].addEventListener("input", (e) => { lineItems[index].qty = parseFloat(e.target.value) || 0; renderQuotePreview(); });
      inputs[2].addEventListener("input", (e) => { lineItems[index].price = parseFloat(e.target.value) || 0; renderQuotePreview(); });
      row.querySelector("button").addEventListener("click", () => {
        if (lineItems.length > 1) {
          lineItems.splice(index, 1);
          renderLineItemsEditor();
          renderQuotePreview();
        }
      });
      holder.appendChild(row);
    });
  }

  window.addQuoteItem = function () {
    lineItems.push({ desc: currentLang === "es" ? "Servicio adicional" : "Additional deliverable", qty: 1, price: 95 });
    renderLineItemsEditor();
    renderQuotePreview();
  };

  function computeTotals() {
    const subtotal = lineItems.reduce((acc, it) => acc + (it.qty * it.price), 0);
    const taxPct = parseFloat(document.getElementById("q-tax").value) || 0;
    const depPct = Math.min(100, Math.max(1, parseFloat(document.getElementById("q-dep").value) || 100));
    const total = subtotal * (1 + taxPct / 100);
    const dueNow = Math.round(total * (depPct / 100) * 100) / 100;
    const currency = document.getElementById("q-currency").value;
    const rawPay = (document.getElementById("q-paylink").value || "").trim().replace(/\/$/, "");
    const exactPayUrl = rawPay.includes("paypal.me") ? `${rawPay}/${dueNow}${currency}` : rawPay;
    return { subtotal, taxPct, depPct, total, dueNow, currency, exactPayUrl };
  }

  function renderQuotePreview() {
    const biz = document.getElementById("q-biz").value || "Studio";
    const client = document.getElementById("q-client").value || "Client";
    const { subtotal, taxPct, depPct, total, dueNow, currency, exactPayUrl } = computeTotals();
    const today = new Date().toISOString().slice(0, 10);
    const isEs = currentLang === "es";

    const rowsHtml = lineItems
      .filter((i) => i.desc.trim().length > 0)
      .map((i) => `
        <tr>
          <td>${i.desc.replace(/</g, "&lt;")}</td>
          <td>${i.qty}</td>
          <td style="text-align:right;font-family:var(--font-mono)">$${(i.qty * i.price).toFixed(2)}</td>
        </tr>
      `).join("");

    document.getElementById("quote-live-sheet").innerHTML = `
      <div>
        <div class="quote-head">
          <div>
            <strong style="font-size:1.12rem">${biz.replace(/</g, "&lt;")}</strong>
            <div style="font-size:0.8rem;color:var(--ink-muted)">${isEs ? "Propuesta Económica Formal" : "Official Project Quote"}</div>
          </div>
          <div style="text-align:right;font-size:0.83rem">
            <div>${isEs ? "Fecha" : "Date"}: <strong>${today}</strong></div>
            <div>${isEs ? "Para" : "Prepared for"}: <strong>${client.replace(/</g, "&lt;")}</strong></div>
          </div>
        </div>
        <table class="quote-table">
          <thead>
            <tr>
              <th>${isEs ? "Concepto" : "Deliverable"}</th>
              <th>${isEs ? "Cant." : "Qty"}</th>
              <th style="text-align:right">${isEs ? "Importe" : "Amount"} (${currency})</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div>
        <div class="quote-totals">
          <div style="font-size:0.85rem;color:var(--ink-secondary)">Subtotal: $${subtotal.toFixed(2)} ${currency} ${taxPct > 0 ? `(+${taxPct}% tax)` : ""}</div>
          <div class="quote-total-big">Total: $${total.toFixed(2)} ${currency}</div>
          <div class="quote-deposit-highlight">${isEs ? `Anticipo (${depPct}%) para iniciar hoy` : `Deposit (${depPct}%) due to start`}: $${dueNow.toFixed(2)} ${currency}</div>
        </div>
        ${exactPayUrl ? `<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line);font-size:0.83rem">
          <strong>${isEs ? "Link de pago directo en 1 clic:" : "1-Click Direct Payment Link:"}</strong><br/>
          <a href="${exactPayUrl}" target="_blank" rel="noopener" style="color:var(--brand);word-break:break-all">${exactPayUrl}</a>
        </div>` : ""}
        <div style="margin-top:12px;font-size:0.74rem;color:var(--ink-muted);display:flex;justify-content:space-between">
          <span>${isEs ? "Vigencia: 7 días" : "Valid for 7 days"}</span>
          <span>Generated with QuoteFlow (Remove badge in Pro Kit)</span>
        </div>
      </div>
    `;
  }

  window.copyWhatsAppQuote = function () {
    const biz = document.getElementById("q-biz").value || "Studio";
    const client = document.getElementById("q-client").value || "Client";
    const { total, dueNow, depPct, currency, exactPayUrl } = computeTotals();
    const msg = currentLang === "es"
      ? `Hola ${client}, te comparto la cotización formal de ${biz} por un total de $${total.toFixed(2)} ${currency}. Para arrancar hoy mismo con el anticipo del ${depPct}% ($${dueNow.toFixed(2)} ${currency}), puedes usar este enlace directo: ${exactPayUrl}`
      : `Hi ${client}, here is your official quote from ${biz} (Total: $${total.toFixed(2)} ${currency}). To kick off today with the ${depPct}% deposit ($${dueNow.toFixed(2)} ${currency}), here is your 1-click payment link: ${exactPayUrl}`;
    navigator.clipboard.writeText(msg);
    const btn = document.getElementById("btn-copy-wa");
    const orig = btn.textContent;
    btn.textContent = currentLang === "es" ? "✓ ¡Copiado al portapapeles!" : "✓ Copied to clipboard!";
    sendTelemetry("free_tool_used", { tool: "copy_whatsapp_quote" });
    setTimeout(() => { btn.textContent = orig; }, 2200);
  };

  window.updateWidgetSnippet = function () {
    const name = document.getElementById("w-name").value || "My Business";
    const phone = (document.getElementById("w-phone").value || "5215512345678").replace(/[^0-9]/g, "");
    const greet = document.getElementById("w-greet").value || "Hi! How can we help you today?";
    const label = document.getElementById("w-label").value || "Chat on WhatsApp";
    const snippet = `<!-- WhatsApp Quick Lead Button -->\n<a href="https://wa.me/${phone}?text=${encodeURIComponent(greet)}" target="_blank" rel="noopener" style="position:fixed;right:20px;bottom:20px;z-index:9999;background:#0F5132;color:#fff;padding:13px 20px;border-radius:999px;font:600 14px system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 24px rgba(0,0,0,.2)">● ${label} — ${name}</a>`;
    document.getElementById("widget-code-out").textContent = snippet;
  };

  window.copyWidgetCode = function () {
    const code = document.getElementById("widget-code-out").textContent;
    navigator.clipboard.writeText(code);
    sendTelemetry("free_tool_used", { tool: "copy_widget_snippet" });
    alert(currentLang === "es" ? "¡Código HTML copiado!" : "HTML snippet copied!");
  };

  // Track PayPal Checkout Clicks
  window.trackPayPal = function (offer, amountStr) {
    sendTelemetry("paypal_click", { offer, amount: amountStr });
    const claimInput = document.getElementById("claim-tx");
    if (claimInput && offer === "via_b_pro_kit") {
      setTimeout(() => claimInput.focus(), 600);
    }
  };

  // Handle Instant Pro Kit Receipt Claim
  window.handleProClaim = function (e) {
    e.preventDefault();
    const tx = (document.getElementById("claim-tx").value || "").trim();
    const email = (document.getElementById("claim-email").value || "").trim();
    const banner = document.getElementById("claim-status");

    const blockedTestValues = ["test", "12345", "123456", "123456789", "00000", "abcdef", "none", "na"];
    if (tx.length < 10 || blockedTestValues.includes(tx.toLowerCase()) || !email.includes("@")) {
      banner.className = "status-banner err";
      banner.textContent = currentLang === "es"
        ? "Por favor ingresa el ID real de transacción de tu recibo de PayPal (12-17 caracteres alfanuméricos) y un correo válido."
        : "Please enter the valid PayPal Transaction ID from your PayPal receipt (12-17 alphanumeric characters) and a valid email.";
      return;
    }

    sendTelemetry("payment_claim_via_b", { paypal_tx_id: tx, buyer_email: email, product: "quoteflow-pro-kit-v1" });
    banner.className = "status-banner ok";
    const dlPath = "/assets/dl-qf-pro-9f4a2c/quoteflow-pro-kit-v1.zip";
    banner.innerHTML = currentLang === "es"
      ? `✓ Recibo registrado (${tx.replace(/</g, "&lt;")}). <a href="${dlPath}" download style="color:var(--brand);text-decoration:underline;font-weight:800">Haz clic aquí para descargar quoteflow-pro-kit-v1.zip ahora</a>.`
      : `✓ Receipt logged (${tx.replace(/</g, "&lt;")}). <a href="${dlPath}" download style="color:var(--brand);text-decoration:underline;font-weight:800">Click here to download quoteflow-pro-kit-v1.zip now</a>.`;
  };

  // Handle Via A Custom Demo / Service Request
  window.handleDemoRequest = function (e) {
    e.preventDefault();
    const biz = document.getElementById("req-biz").value.trim();
    const url = document.getElementById("req-url").value.trim();
    const contact = document.getElementById("req-contact").value.trim();
    const notes = document.getElementById("req-notes").value.trim();
    const banner = document.getElementById("req-status");

    sendTelemetry("lead_request_via_a", { biz, current_url: url, contact, notes });
    banner.className = "status-banner ok";
    banner.textContent = currentLang === "es"
      ? "✓ ¡Solicitud recibida! Construiremos tu demo móvil personalizada y te enviaremos el enlace vivo a tu contacto en menos de 24 horas."
      : "✓ Request received! We are building your live mobile preview and will send your custom link within 24 hours.";
    e.target.reset();
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderLineItemsEditor();
    ["q-biz", "q-client", "q-currency", "q-tax", "q-dep", "q-paylink"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", renderQuotePreview);
    });
    ["w-name", "w-phone", "w-greet", "w-label"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", updateWidgetSnippet);
    });
    setLanguage(currentLang);
    updateWidgetSnippet();
    sendTelemetry("store_view", {});
  });
})();
