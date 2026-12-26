export const soigner = (texte: string) =>
  texte
    .replace(/'/g, '’')
    .replace(/ (?=[:;?!»])/g, '\u00a0')
    .replace(/« /g, '«\u00a0');
