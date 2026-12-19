// Tout le contenu modifiable du site est ici.
export const profile = {
  name: "Tryzx",
  // Laisser vide tant que l'information n'est pas connue : « à compléter » s'affiche.
  bio: "",
  interests: [] as string[],
  skills: [] as string[],
  technologies: [] as string[],
  now: "",
  email: "",
};

export const links = {
  youtube: "https://www.youtube.com/@Tryzx14",
  youtubeHandle: "Tryzx14",
  githubUser: "tryzx14", // à vérifier
  others: [] as { name: string; url: string }[],
};

export type Project = {
  slug: string; // utilisé par /project <slug>
  name: string;
  description: string;
  technologies: string[];
  status: "En développement" | "En ligne" | "Terminé" | "Archivé";
  notes?: string;
  image?: string; // ex. "/projets/logo.png" (dans public/)
  url?: string;
  repo?: string;
};

export const projects: Project[] = [];
