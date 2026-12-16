// Sistema de arquivos virtual: só navega, não conhece comandos nem fases.

export function ehDiretorio(no) {
  return no.tipo === "dir";
}

// Devolve o nome real do filho, sem diferenciar maiúsculas, ou undefined.
function buscarNome(no, nome) {
  const procurado = nome.toLowerCase();
  return Object.keys(no.filhos).find((real) => real.toLowerCase() === procurado);
}

export function resolverCaminho(raiz, atual, caminho) {
  // Caminho relativo vira absoluto ao ser colado depois do diretório atual.
  const completo = caminho.startsWith("/") ? caminho : `${atual}/${caminho}`;

  // Duas pilhas paralelas: os nomes reais percorridos e os nós visitados.
  const nomes = [];
  const nos = [raiz];

  for (const parte of completo.split("/")) {
    const no = nos[nos.length - 1];

    // Se ainda há algo depois (até uma barra), o nó atual precisa ser diretório.
    if (!ehDiretorio(no)) return { ok: false };

    // "" aparece em "/" inicial, "//" e "/" final; "." é o próprio diretório.
    if (parte === "" || parte === ".") continue;

    if (parte === "..") {
      // Na raiz não há o que remover: continua na raiz.
      if (nomes.length > 0) {
        nomes.pop();
        nos.pop();
      }
      continue;
    }

    const nome = buscarNome(no, parte);
    if (nome === undefined) return { ok: false };

    nomes.push(nome);
    nos.push(no.filhos[nome]);
  }

  return { ok: true, caminho: `/${nomes.join("/")}`, no: nos[nos.length - 1] };
}

// Ordem definida no RF04: compara os nomes em minúsculas.
function compararNomes(a, b) {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x < y) return -1;
  if (x > y) return 1;
  return 0;
}

export function listar(no, incluirOcultos) {
  return Object.keys(no.filhos)
    .filter((nome) => incluirOcultos || !nome.startsWith("."))
    .sort(compararNomes)
    .map((nome) => (ehDiretorio(no.filhos[nome]) ? `${nome}/` : nome));
}
