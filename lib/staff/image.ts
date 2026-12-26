const COTE_MAX = 1920;
const QUALITE = 0.85;

const lireBase64 = (fichier: Blob) =>
  new Promise<string>((ok, fail) => {
    const lecteur = new FileReader();
    lecteur.onload = () => ok(String(lecteur.result).split(',')[1] ?? '');
    lecteur.onerror = () => fail(lecteur.error);
    lecteur.readAsDataURL(fichier);
  });

const redessiner = async (fichier: File) => {
  const source = await createImageBitmap(fichier).catch(() => {
    throw new Error('Image illisible. Réessaie avec un autre fichier.');
  });
  const echelle = Math.min(1, COTE_MAX / Math.max(source.width, source.height));
  const toile = document.createElement('canvas');
  toile.width = Math.max(1, Math.round(source.width * echelle));
  toile.height = Math.max(1, Math.round(source.height * echelle));
  toile.getContext('2d')!.drawImage(source, 0, 0, toile.width, toile.height);
  source.close();
  const image = await new Promise<Blob | null>((ok) => toile.toBlob(ok, 'image/webp', QUALITE));
  if (!image) throw new Error('Image illisible. Réessaie avec un autre fichier.');
  return image;
};

export const preparerImage = async (fichier: File) => {
  const image = fichier.type === 'image/gif' ? fichier : await redessiner(fichier);
  return { apercu: URL.createObjectURL(image), data: await lireBase64(image) };
};
