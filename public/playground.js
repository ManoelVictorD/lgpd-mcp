/* lgpd-mcp — playground.
 * Fala só com a ponte local /api/* do próprio servidor: os mesmos
 * handlers das tools MCP, a mesma validação e a mesma resposta com
 * fonte e data. Nenhum dado sai do navegador além da chamada local.
 * Nenhum HTML é montado a partir de dado externo: texto vai por
 * textContent; o JSON vai para <pre> por textContent. */
"use strict";

const $ = (id) => document.getElementById(id);

const EXEMPLOS = {
  "artigo-52": { tool: "consulta_artigo", arguments: { numero: "52" } },
  "prazo-incidente": {
    tool: "consulta_prazos",
    arguments: { id: "incidente-anpd-3-dias-uteis" },
  },
  "direito-portabilidade": {
    tool: "direitos_do_titular",
    arguments: { direito: "portabilidade" },
  },
};

let tools = [];

/** 3D tilt nos cartões: imersão leve, sem exagero. */
function aplicaTilt(cartao) {
  cartao.addEventListener("mousemove", (evento) => {
    const retangulo = cartao.getBoundingClientRect();
    const x = (evento.clientX - retangulo.left) / retangulo.width - 0.5;
    const y = (evento.clientY - retangulo.top) / retangulo.height - 0.5;
    cartao.style.transform = `perspective(900px) rotateY(${String(x * 7)}deg) rotateX(${String(-y * 7)}deg) translateY(-3px)`;
  });
  cartao.addEventListener("mouseleave", () => {
    cartao.style.transform = "";
  });
}

function constroiGrade() {
  const grade = $("grade-ferramentas");
  grade.replaceChildren();
  tools.forEach((tool, indice) => {
    const cartao = document.createElement("button");
    cartao.type = "button";
    cartao.className = "cartao-ferramenta";
    cartao.setAttribute("role", "listitem");
    cartao.addEventListener("click", () => selecionaTool(tool.name));

    const numero = document.createElement("span");
    numero.className = "cartao-numero";
    numero.textContent = String(indice + 1).padStart(2, "0");

    const titulo = document.createElement("h3");
    titulo.textContent = tool.title;

    const descricao = document.createElement("p");
    descricao.textContent = tool.description;

    const nome = document.createElement("span");
    nome.className = "cartao-nome";
    nome.textContent = tool.name;

    cartao.append(numero, titulo, descricao, nome);
    aplicaTilt(cartao);
    grade.appendChild(cartao);
  });
}

function constroiSelect() {
  const select = $("select-tool");
  select.replaceChildren();
  tools.forEach((tool) => {
    const opcao = document.createElement("option");
    opcao.value = tool.name;
    opcao.textContent = `${tool.title} (${tool.name})`;
    select.appendChild(opcao);
  });
  select.addEventListener("change", () => {
    selecionaTool(select.value, false);
    constroiCampos();
  });
}

function marcaCartaoAtivo(nome) {
  document.querySelectorAll(".cartao-ferramenta").forEach((cartao) => {
    const nomeNoCartao = cartao.querySelector(".cartao-nome");
    cartao.classList.toggle(
      "ativo",
      nomeNoCartao !== null && nomeNoCartao.textContent === nome,
    );
  });
}

function selecionaTool(nome, rolar = true) {
  const select = $("select-tool");
  if (select.value !== nome) select.value = nome;
  marcaCartaoAtivo(nome);
  constroiCampos();
  if (rolar) {
    $("testador").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function constroiCampos() {
  const nome = $("select-tool").value;
  const tool = tools.find((t) => t.name === nome);
  const area = $("campos-dinamicos");
  area.replaceChildren();
  if (tool === undefined) return;
  const propriedades =
    tool.inputSchema && typeof tool.inputSchema === "object"
      ? tool.inputSchema.properties ?? {}
      : {};
  for (const [chave, esquema] of Object.entries(propriedades)) {
    const rotulo = document.createElement("label");
    rotulo.className = "campo";

    const titulo = document.createElement("span");
    titulo.className = "campo-rotulo";
    titulo.textContent = chave;
    rotulo.appendChild(titulo);

    const esquemaObj =
      esquema !== null && typeof esquema === "object" ? esquema : {};
    const valoresEnum = Array.isArray(esquemaObj.enum)
      ? esquemaObj.enum
      : null;

    if (valoresEnum !== null) {
      const select = document.createElement("select");
      select.name = chave;
      select.dataset.tipo = "string";
      const vazio = document.createElement("option");
      vazio.value = "";
      vazio.textContent = "— qualquer —";
      select.appendChild(vazio);
      for (const valor of valoresEnum) {
        const opcao = document.createElement("option");
        opcao.value = String(valor);
        opcao.textContent = String(valor);
        select.appendChild(opcao);
      }
      rotulo.appendChild(select);
    } else if (esquemaObj.type === "integer" || esquemaObj.type === "number") {
      const input = document.createElement("input");
      input.type = "number";
      input.name = chave;
      input.dataset.tipo = "number";
      if (typeof esquemaObj.minimum === "number")
        input.min = String(esquemaObj.minimum);
      if (typeof esquemaObj.maximum === "number")
        input.max = String(esquemaObj.maximum);
      rotulo.appendChild(input);
    } else {
      const input = document.createElement("input");
      input.type = "text";
      input.name = chave;
      input.dataset.tipo = "string";
      rotulo.appendChild(input);
    }

    if (typeof esquemaObj.description === "string" && esquemaObj.description) {
      const ajuda = document.createElement("p");
      ajuda.className = "campo-ajuda";
      ajuda.textContent = esquemaObj.description;
      rotulo.appendChild(ajuda);
    }
    area.appendChild(rotulo);
  }
}

function leArgumentos() {
  const argumentos = {};
  const form = $("form-testador");
  for (const elemento of form.elements) {
    if (
      (elemento instanceof HTMLInputElement ||
        elemento instanceof HTMLSelectElement) &&
      elemento.name &&
      elemento.value !== ""
    ) {
      argumentos[elemento.name] =
        elemento.dataset.tipo === "number"
          ? Number(elemento.value)
          : elemento.value;
    }
  }
  return argumentos;
}

function preencheArgumentos(argumentos) {
  const form = $("form-testador");
  for (const elemento of form.elements) {
    if (
      (elemento instanceof HTMLInputElement ||
        elemento instanceof HTMLSelectElement) &&
      elemento.name
    ) {
      const valor = argumentos[elemento.name];
      elemento.value = valor === undefined ? "" : String(valor);
    }
  }
}

async function chamaTool(tool, argumentos) {
  const status = $("resultado-status");
  const botao = $("botao-chamar");
  status.textContent = "chamando…";
  status.className = "resultado-status";
  botao.disabled = true;
  try {
    const resposta = await fetch("/api/call", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tool, arguments: argumentos }),
    });
    const corpo = await resposta.json();
    const resultado = corpo.result ?? corpo;
    $("resultado-json").textContent = JSON.stringify(resultado, null, 2);
    if (corpo.isError === true || resposta.status >= 400) {
      status.textContent = "erro";
      status.className = "resultado-status erro";
      $("resultado-fonte").hidden = true;
      $("carimbo").hidden = true;
    } else {
      status.textContent = "ok";
      status.className = "resultado-status ok";
      if (typeof resultado.fonte === "string") {
        $("resultado-fonte-texto").textContent = resultado.fonte;
        $("resultado-fonte-data").textContent =
          typeof resultado.atualizado_em === "string"
            ? `${resultado.atualizado_em} (dados v${String(resultado.dados_versao ?? "?")})`
            : "—";
        $("resultado-fonte").hidden = false;
        const carimbo = $("carimbo");
        carimbo.hidden = false;
        carimbo.style.animation = "none";
        void carimbo.offsetWidth;
        carimbo.style.animation = "";
      } else {
        $("resultado-fonte").hidden = true;
        $("carimbo").hidden = true;
      }
    }
  } catch {
    status.textContent = "erro";
    status.className = "resultado-status erro";
    $("resultado-json").textContent =
      "Não foi possível falar com o servidor local. Verifique se ele está rodando (npm run start:http).";
    $("resultado-fonte").hidden = true;
    $("carimbo").hidden = true;
  } finally {
    botao.disabled = false;
  }
}

async function carregaDadosIniciais() {
  try {
    const resposta = await fetch("/api/tools");
    const corpo = await resposta.json();
    tools = corpo.tools ?? [];
    constroiGrade();
    constroiSelect();
    selecionaTool("consulta_artigo", false);

    const [artigos, prazos, sancoes, tempo] = await Promise.all([
      fetch("/api/call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: "consulta_artigo", arguments: {} }),
      }).then((r) => r.json()),
      fetch("/api/call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: "consulta_prazos", arguments: {} }),
      }).then((r) => r.json()),
      fetch("/api/call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: "sancoes_e_valores", arguments: {} }),
      }).then((r) => r.json()),
      fetch("/api/call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: "linha_do_tempo_lgpd", arguments: {} }),
      }).then((r) => r.json()),
    ]);

    if (artigos.result) {
      $("dado-artigos").textContent = String(artigos.result.total ?? "—");
      $("hero-versao").textContent =
        `Dados v${String(artigos.result.dados_versao ?? "?")} · atualizados em ${String(artigos.result.atualizado_em ?? "—")} · próxima revisão em ${String(artigos.result.proxima_revisao_em ?? "—")}`;
      $("rodape-fonte").textContent =
        `Fontes: ${String(artigos.result.fonte ?? "")}`;
    }
    if (prazos.result) {
      $("dado-prazos").textContent = String(prazos.result.total ?? "—");
    }
    if (sancoes.result) {
      const lista = $("sancoes-lista");
      lista.replaceChildren();
      for (const sancao of sancao.lista ?? []) {
        const card = document.createElement("article");
        card.className = "sancao";
        const titulo = document.createElement("h3");
        titulo.textContent = `${String(sancao.inciso)} — ${String(sancao.nome)}`;
        const descricao = document.createElement("p");
        descricao.textContent = String(sancao.descricao);
        const valor = document.createElement("span");
        valor.className = "sancao-valor";
        valor.textContent = String(sancao.valor);
        card.append(titulo, descricao, valor);
        lista.appendChild(card);
      }
      requestAnimationFrame(() => {
        $("medidor-preenchimento").style.width = "100%";
      });
    }
    if (tempo.result) {
      const trilho = $("trilho-tempo");
      trilho.replaceChildren();
      for (const evento of tempo.result.eventos ?? []) {
        const card = document.createElement("article");
        card.className = "evento";
        const data = document.createElement("span");
        data.className = "evento-data";
        data.textContent = String(evento.data);
        const titulo = document.createElement("h3");
        titulo.textContent = String(evento.titulo);
        const descricao = document.createElement("p");
        descricao.textContent = String(evento.descricao);
        const fonte = document.createElement("span");
        fonte.className = "evento-fonte";
        fonte.textContent = `Fonte: ${String(evento.fonte)}`;
        const tema = document.createElement("span");
        tema.className = "evento-tema";
        tema.textContent = String(evento.tema);
        card.append(data, titulo, descricao, fonte);
        card.appendChild(document.createElement("br"));
        card.appendChild(tema);
        trilho.appendChild(card);
      }
    }
  } catch {
    $("hero-versao").textContent =
      "Não foi possível carregar os dados do servidor local. Rode npm run start:http e recarregue a página.";
  }
}

$("form-testador").addEventListener("submit", (evento) => {
  evento.preventDefault();
  void chamaTool($("select-tool").value, leArgumentos());
});

document.querySelectorAll("[data-exemplo]").forEach((botao) => {
  botao.addEventListener("click", () => {
    const chave = botao.getAttribute("data-exemplo");
    const exemplo = chave !== null ? EXEMPLOS[chave] : undefined;
    if (exemplo === undefined) return;
    selecionaTool(exemplo.tool, false);
    preencheArgumentos(exemplo.arguments);
    void chamaTool(exemplo.tool, exemplo.arguments);
    $("testador").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

void carregaDadosIniciais().finally(() => document.getElementById("carregando-inicial")?.remove());
