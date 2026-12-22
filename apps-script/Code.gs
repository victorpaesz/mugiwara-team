// ============================================================
// Mugiwara Team Picks — sincronização estilo planilha
// Google Apps Script ligado a uma planilha do Google Sheets.
//
// O que ele faz: guarda os dados do site (JSON) dentro da
// planilha e entrega/atualiza esses dados pro site, exigindo
// a senha compartilhada. Quem não tem a senha não lê nem escreve.
//
// PASSO ÚNICO OBRIGATÓRIO: troque a senha na linha abaixo por
// uma senha sua (a mesma que você vai passar pro seu amigo).
// ============================================================
var SENHA = "TROQUE-ESTA-SENHA";

var ABA = "dados";          // aba da planilha onde o JSON fica guardado
var TAMANHO_PEDACO = 40000; // limite de caracteres por célula é 50 mil

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000); // um de cada vez: evita dois salvamentos ao mesmo tempo
  try {
    var pedido = JSON.parse(e.postData.contents);
    if (!pedido || pedido.senha !== SENHA) {
      return responder({ ok: false, erro: "senha" });
    }
    if (pedido.action === "get") {
      var atual = lerDados();
      return responder({
        ok: true,
        version: atual.version,
        updatedAt: atual.updatedAt,
        data: atual.data
      });
    }
    if (pedido.action === "put") {
      var antes = lerDados();
      // Se outra pessoa salvou depois da versão que este aparelho conhecia,
      // não sobrescreve: avisa o conflito pro site decidir com o usuário.
      if (typeof pedido.baseVersion === "number" && pedido.baseVersion !== antes.version) {
        return responder({ ok: false, erro: "conflito", version: antes.version, updatedAt: antes.updatedAt });
      }
      var novaVersao = antes.version + 1;
      var agora = new Date().toISOString();
      gravarDados(pedido.data, novaVersao, agora);
      return responder({ ok: true, version: novaVersao, updatedAt: agora });
    }
    return responder({ ok: false, erro: "acao-desconhecida" });
  } catch (err) {
    return responder({ ok: false, erro: "interno", detalhe: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Abrir a URL no navegador só mostra este aviso (não entrega dado nenhum).
function doGet() {
  return responder({ ok: true, servico: "mugiwara-sync" });
}

function responder(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function abaDados() {
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var aba = planilha.getSheetByName(ABA);
  if (!aba) aba = planilha.insertSheet(ABA);
  return aba;
}

// Layout da aba "dados":
//   A1 = versão (número)   B1 = atualizado em (ISO)
//   A2, A3, A4... = o JSON dos dados, em pedaços de até 40 mil caracteres
function lerDados() {
  var aba = abaDados();
  var version = Number(aba.getRange("A1").getValue()) || 0;
  var updatedAt = String(aba.getRange("B1").getValue() || "");
  if (!version) return { version: 0, updatedAt: "", data: null };
  var ultimaLinha = aba.getLastRow();
  var pedacos = [];
  if (ultimaLinha >= 2) {
    var valores = aba.getRange(2, 1, ultimaLinha - 1, 1).getValues();
    for (var i = 0; i < valores.length; i++) pedacos.push(String(valores[i][0] || ""));
  }
  var texto = pedacos.join("");
  return { version: version, updatedAt: updatedAt, data: texto ? JSON.parse(texto) : null };
}

function gravarDados(data, version, updatedAt) {
  var aba = abaDados();
  var texto = JSON.stringify(data);
  var pedacos = [];
  for (var i = 0; i < texto.length; i += TAMANHO_PEDACO) {
    pedacos.push([texto.slice(i, i + TAMANHO_PEDACO)]);
  }
  if (!pedacos.length) pedacos.push([""]);
  aba.clearContents();
  aba.getRange("A1").setValue(version);
  aba.getRange("B1").setValue(updatedAt);
  aba.getRange(2, 1, pedacos.length, 1).setValues(pedacos);
}
