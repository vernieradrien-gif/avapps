// ============================================================
//  MIMES DU JEU « INFILTRATION »
// ============================================================
//  Les agents reçoivent tous le même mime, les infiltrés rien.
//  Au bip, tout le monde mime en même temps : les infiltrés
//  doivent copier les autres sans se faire repérer.
//
//  Un bon mime est simple, visible et de préférence sans bruit.
//  Pour en ajouter : une ligne "Mon mime", par mime,
//  ou directement dans l'appli (menu « Mimes »).
// ============================================================

window.MIMES = [
  "Fais du surf",
  "Imite un chien",
  "Imite un astronaute",
  "Mange des spaghettis",
  "Imite Michael Jackson",
  "Imite Spiderman",
  "Coiffe-toi les cheveux",
  "Fais du TPL (présentoir)",
  "Conduis comme un pilote de rallye",
  "Mange avec des baguettes",
  "Fais du karaté",
  "Sonne les cloches",
  "Mettez-vous en file indienne",
  "Pose la tête sur la table",
  "Fais le poisson",
  "Ne cligne pas des yeux",
  "Imite Superman",
  "Imite une banane qu'on épluche",
  "Coupe du bois",
  "Fais du cerf-volant",
  "Fais le robot",
  "Grimpe à une échelle",
  "Tire à l'arc",
  "Épluche une orange",
  "Brûle-toi avec un café chaud",
  "Éteins un feu comme un pompier",
  "Change une ampoule",
  "Ponds un œuf comme une poule",
  "Prends un paysage en photo",
  "Prends un selfie",
  "Regarde au loin avec une longue-vue",
  "Rame dans un canoë",
  "Joue de la guitare",
  "Joue du piano",
  "Dirige un orchestre",
  "Brosse-toi les dents",
  "Repasse une chemise",
  "Lance une canne à pêche",
  "Fais du vélo",
  "Nage la brasse",
  "Fais des pompes",
  "Fais du hula hoop",
  "Imite un singe",
  "Imite un chat qui fait sa toilette",
  "Imite une statue",
  "Tape à l'ordinateur",
  "Fais une pâte à gâteau",
  "Joue au tennis",
  "Fais du ski",
  "Promène un chien en laisse",
  "Lave une fenêtre",
  "Gonfle un ballon",
  "Marche contre le vent",
  "Fais un bonhomme de neige",
  "Imite un zombie",
  "Berce un bébé",
  "Jongle avec des balles",
  "Mets du rouge à lèvres",
  "Visse une ampoule au plafond",
  "Fais de la boxe"
];

// ============================================================
//  PAIRES DE MIMES (option « mode agent double » d'Infiltration)
// ============================================================
//  Les agents reçoivent un mime, les infiltrés l'autre mime de la
//  paire, sans savoir qu'ils sont infiltrés. Les deux mimes doivent
//  se ressembler sans être identiques.
//  Pour en ajouter : une ligne ["Mime 1", "Mime 2"],
//  ou directement dans l'appli (menu « Paires de mimes »).
// ============================================================

window.MIME_PAIRS = [
  ["Fais du surf", "Fais du skateboard"],
  ["Joue de la guitare", "Joue du violon"],
  ["Joue du piano", "Tape à l'ordinateur"],
  ["Brosse-toi les dents", "Rase-toi"],
  ["Mange des spaghettis", "Mange une soupe"],
  ["Mange avec des baguettes", "Mange un hamburger"],
  ["Fais du karaté", "Fais de la boxe"],
  ["Coupe du bois", "Plante un clou au marteau"],
  ["Prends un selfie", "Prends un paysage en photo"],
  ["Imite un chien", "Imite un chat"],
  ["Imite un singe", "Imite un gorille"],
  ["Fais le robot", "Imite un zombie"],
  ["Nage la brasse", "Nage le crawl"],
  ["Fais du ski", "Fais du patin à glace"],
  ["Joue au tennis", "Joue au ping-pong"],
  ["Imite Superman", "Imite Spiderman"],
  ["Change une ampoule", "Lave une fenêtre"],
  ["Repasse une chemise", "Plie du linge"],
  ["Épluche une orange", "Épluche une banane"],
  ["Coiffe-toi les cheveux", "Sèche-toi les cheveux"],
  ["Tire à l'arc", "Lance une fléchette"],
  ["Grimpe à une échelle", "Escalade un mur"],
  ["Dirige un orchestre", "Joue de la batterie"],
  ["Berce un bébé", "Change une couche"],
  ["Conduis une voiture", "Conduis une moto"],
  ["Fais des pompes", "Soulève des haltères"],
  ["Bois un café brûlant", "Mange une glace qui fond"],
  ["Fais du cerf-volant", "Lance une canne à pêche"],
  ["Pétris une pâte à pizza", "Mélange une pâte à gâteau"],
  ["Regarde au loin avec une longue-vue", "Regarde avec des jumelles"],
  ["Jongle avec des balles", "Fais rebondir un ballon de basket"],
  ["Rame dans une barque", "Pédale sur un vélo"]
];
