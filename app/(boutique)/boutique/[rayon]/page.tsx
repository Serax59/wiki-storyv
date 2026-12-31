import { Etal } from '@/components/boutique/Etal';
import { Portes } from '@/components/boutique/Portes';
import { TeteRayon } from '@/components/boutique/TeteRayon';
import { RAYONS } from '@/lib/boutique';
import { metaPage } from '@/lib/site';

type Props = { params: Promise<{ rayon: string }> };

const trouver = async (params: Props['params']) => {
  const { rayon } = await params;
  return RAYONS.find(({ id }) => id === rayon)!;
};

const IMAGES: Record<string, string> = { vehicules: 'vehicule', armes: 'arme-biais', objets: 'objets' };

export const dynamicParams = false;
export const generateStaticParams = () => RAYONS.map(({ id }) => ({ rayon: id }));
export const generateMetadata = async ({ params }: Props) => {
  const { titre, texte } = await trouver(params);
  return metaPage({ titre: `${titre}, boutique`, description: `${texte} Boutique du serveur GTA\u00a0RP Story\u00a0V.`, photo: 'accueil' });
};

export default async function PageRayon({ params }: Props) {
  const { id, titre, texte, camp, livraison, articles } = await trouver(params);
  return (
    <div data-camp={camp} className="rayon">
      <TeteRayon adresse={`/boutique/${id}/`} titre={titre} texte={texte} camp={camp} image={IMAGES[id]!} />
      <section className="cadre rayon__corps">
        <h2 className="sr-only">Articles</h2>
        <Etal articles={articles} livraison={livraison} complet />
        <Portes sauf={id} />
      </section>
    </div>
  );
}
