/* ===================================================================
   PARTICIPE DA PRÉ-CAMPANHA — Kim Kataguiri
   Header scroll · máscara/busca de CEP · validação · sucesso
=================================================================== */
(function () {
  "use strict";

  /* ---------- Header com fundo ao rolar ---------- */
  var header = document.getElementById("header");
  function onScroll() {
    if (window.scrollY > 24) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Elementos do formulário ---------- */
  var form = document.getElementById("signup-form");
  var formHead = document.querySelector(".lead-form-card .form-head");
  var successPanel = document.getElementById("success-panel");
  var submitBtn = document.getElementById("submit-btn");

  var fields = {
    email: document.getElementById("email"),
    cep: document.getElementById("cep"),
    uf: document.getElementById("uf"),
    cidade: document.getElementById("cidade"),
    endereco: document.getElementById("endereco"),
    numero: document.getElementById("numero"),
    consent: document.getElementById("consent")
  };

  var cepStatus = document.getElementById("cep-status");

  // Clicar no link da política não deve marcar/desmarcar o consentimento.
  var consentLink = document.querySelector(".consent a");
  if (consentLink) consentLink.addEventListener("click", function (e) { e.stopPropagation(); });

  function setError(name, message) {
    var slot = document.querySelector('[data-error-for="' + name + '"]');
    if (slot) slot.textContent = message || "";
    var el = fields[name];
    if (el && el.type !== "checkbox") {
      if (message) el.classList.add("invalid");
      else el.classList.remove("invalid");
    }
  }

  function clearError(name) { setError(name, ""); }

  /* ---------- Máscara de CEP ---------- */
  fields.cep.addEventListener("input", function () {
    var digits = this.value.replace(/\D/g, "").slice(0, 8);
    this.value = digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
    clearError("cep");
    if (digits.length === 8) lookupCep(digits);
    else cepStatus.textContent = "", cepStatus.className = "cep-status";
  });

  /* ---------- Número apenas com dígitos ---------- */
  fields.numero.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
    clearError("numero");
  });

  /* ---------- Busca de endereço pelo CEP (ViaCEP) ---------- */
  function lookupCep(cep) {
    cepStatus.textContent = "Buscando endereço...";
    cepStatus.className = "cep-status loading";

    fetch("https://viacep.com.br/ws/" + cep + "/json/")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.erro) {
          cepStatus.textContent = "CEP não encontrado. Preencha os campos manualmente.";
          cepStatus.className = "cep-status err";
          return;
        }
        if (data.uf) { fields.uf.value = data.uf; clearError("uf"); }
        if (data.localidade) { fields.cidade.value = data.localidade; clearError("cidade"); }
        if (data.logradouro) { fields.endereco.value = data.logradouro; clearError("endereco"); }
        cepStatus.textContent = "Endereço encontrado.";
        cepStatus.className = "cep-status ok";
        fields.numero.focus();
      })
      .catch(function () {
        cepStatus.textContent = "Não foi possível buscar o CEP. Preencha manualmente.";
        cepStatus.className = "cep-status err";
      });
  }

  /* ---------- Limpa erro ao editar ---------- */
  ["email", "uf", "cidade", "endereco"].forEach(function (name) {
    fields[name].addEventListener("input", function () { clearError(name); });
    fields[name].addEventListener("change", function () { clearError(name); });
  });
  fields.consent.addEventListener("change", function () { clearError("consent"); });

  /* ---------- Validação ---------- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validate() {
    var ok = true;
    var firstInvalid = null;

    function fail(name, msg) {
      setError(name, msg);
      ok = false;
      if (!firstInvalid) firstInvalid = fields[name];
    }

    if (!emailRe.test(fields.email.value.trim())) fail("email", "Informe um e-mail válido.");
    if (fields.cep.value.replace(/\D/g, "").length !== 8) fail("cep", "Informe um CEP com 8 dígitos.");
    if (!fields.uf.value) fail("uf", "Selecione o estado.");
    if (!fields.cidade.value.trim()) fail("cidade", "Informe a cidade.");
    if (!fields.endereco.value.trim()) fail("endereco", "Informe o endereço.");
    if (!fields.numero.value.trim()) fail("numero", "Informe o número.");
    if (!fields.consent.checked) fail("consent", "É necessário autorizar o uso dos dados.");

    if (firstInvalid) firstInvalid.focus();
    return ok;
  }

  /* ---------- Envio ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    submitBtn.classList.add("loading");
    submitBtn.textContent = "Enviando...";

    // COLE AQUI A URL GERADA PELO GOOGLE APPS SCRIPT
    var SHEETS_ENDPOINT = "https://script.google.com/macros/s/AKfycbwIaLvxjNMBfhyzEaObniOtRwV_5w0por53Qne5HLfYlT6VsYkAG9MyVkGKy5zfDxNucw/exec"; 

    // Token exigido pelo Apps Script (deve bater com SUBMIT_TOKEN no Code.gs).
    var payload = {
      token: "8a11cd635afaae2720d76a7cc763ee1de255b86f6a9109d3",
      email: fields.email.value.trim(),
      cep: fields.cep.value.trim(),
      uf: fields.uf.value,
      cidade: fields.cidade.value.trim(),
      endereco: fields.endereco.value.trim(),
      numero: fields.numero.value.trim(),
      complemento: document.getElementById("complemento").value.trim(),
      origem: "landing-participe"
    };

    fetch(SHEETS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: new URLSearchParams(payload).toString(),
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
       // Só mostra sucesso se o Apps Script confirmar a gravação.
       if (!data || data.status !== "ok") {
         throw new Error("Resposta do servidor: " + (data && data.status ? data.status : "desconhecida") + (data && data.message ? " - " + data.message : ""));
       }
       form.hidden = true;
       if (formHead) formHead.hidden = true;
       successPanel.hidden = false;
       successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
    })
    .catch(function(err) {
       // Erro: avisa o usuário e libera o botão para tentar novamente
       console.error("Erro ao enviar:", err);
       submitBtn.classList.remove("loading");
       submitBtn.textContent = "Quero participar";
       alert("Houve um problema ao enviar. Tente novamente.");
    });
  });

})();