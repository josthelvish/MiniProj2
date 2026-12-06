// Links multimédia de um animal ({ types, url }).
// Os links são identificados pelo tipo e não pela posição no array:
// os dados reais nem sempre têm os três tipos, nem pela mesma ordem.

export const LINK_TYPES = ["photo", "video", "sound"];

// Devolve sempre os três links, pela ordem de LINK_TYPES (os que faltam ficam com url vazio).
export function normalizeLinks(links = []) {
  return LINK_TYPES.map(
    type => links.find(link => link.types === type) || { types: type, url: "" }
  );
}

// Remove os links sem url (a API valida cada url com isURL).
export function filledLinks(links = []) {
  return links.filter(link => link.url && link.url.trim() !== "");
}

// Devolve o url de um tipo de link, ou "" se não existir.
export function getLinkUrl(links = [], type) {
  const link = links.find(item => item.types === type);
  return link ? link.url : "";
}
