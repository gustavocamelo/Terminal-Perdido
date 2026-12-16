// Transforma a linha digitada em { comando, args }. Não conhece os comandos.

export function analisar(linha) {
  // trim tira os espaços das pontas; /\s+/ trata vários espaços seguidos como um só.
  const partes = linha.trim().split(/\s+/);

  // "".split(...) devolve [""], então a linha vazia é tratada à parte (RF18).
  if (partes[0] === "") return { comando: null, args: [] };

  // Só o nome do comando vai para minúsculas (RF16); os argumentos ficam como foram digitados.
  return { comando: partes[0].toLowerCase(), args: partes.slice(1) };
}
