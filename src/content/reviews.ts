import type { Locale } from "@/i18n/config";

/**
 * Written client reviews from the public Malt profile, newest first, copied on
 * 2026-12-16. `text` is word for word: typos stay, only stray spaces were removed.
 *
 * `name` and `company` are null when Malt lists the author as a deleted
 * account. Sign those with the platform and the date, never an invented client.
 *
 * Only reviews with a `quote` are shown on the site.
 */
export interface Review {
  /** Set on the reviews that a page asks for by name. */
  id?: string;
  /** Day the review was left on Malt, YYYY-MM-DD. */
  date: string;
  rating: 4 | 5;
  name: string | null;
  company: string | null;
  text: string;
  /**
   * What visitors read. `fr` is the client's own words with the spelling corrected and
   * nothing else, and any cut is marked "[…]". `en` is a translation, labelled as one.
   */
  quote?: Record<Locale, string>;
}

/** Malt's own figure for the whole profile, ratings without a comment included. */
export const MALT_RATING = { average: 4.8, count: 64 } as const;

/** The same, ready for a sentence: "4.8" in English, "4,8" in French. */
export function maltFigures(locale: Locale) {
  return { rating: MALT_RATING.average.toLocaleString(locale), count: MALT_RATING.count };
}

export const REVIEWS: Review[] = [
  {
    date: "2019-11-13",
    rating: 5,
    name: null,
    company: null,
    text: "Prestation rapide et efficace\naucun problème.",
  },
  {
    date: "2018-11-23",
    rating: 4,
    name: null,
    company: null,
    text: "Pour ne pas changer, Akram est au rendez vous, travail sur le SEO performant et rapide.",
  },
  {
    date: "2018-10-15",
    rating: 5,
    name: "Pierre-Guy",
    company: "Digital Service",
    text: "Trés bon travail et freelancer très réactif.",
    quote: {
      fr: "Très bon travail et freelancer très réactif.",
      en: "Very good work, and a very responsive freelancer.",
    },
  },
  {
    date: "2018-10-05",
    rating: 5,
    name: null,
    company: null,
    text: "Un plaisir de travailler avec Akram, qui est d'une extrême gentillesse et toujours disponible. Travaille sur le SEO et différents bugs réalisés sans la moindre difficulté. Je le recommande vivement.",
    quote: {
      fr: "Un plaisir de travailler avec Akram, qui est d'une extrême gentillesse et toujours disponible. Travail sur le SEO et différents bugs réalisé sans la moindre difficulté. Je le recommande vivement.",
      en: "A pleasure to work with Akram, who is extremely kind and always available. SEO work and several bugs, all handled without the slightest difficulty. Highly recommended.",
    },
  },
  {
    date: "2018-10-05",
    rating: 5,
    name: null,
    company: null,
    text: "Prestation de qualité comme d'habitude je vais continuer a travailler avec ce développeur pour mes prochaines missions !",
  },
  {
    date: "2018-07-23",
    rating: 5,
    name: null,
    company: null,
    text: "C'est un partenaire qui m'accompagne maintenant depuis 4 ans tout au long de mon projet avec de multiples compétence une capacité d'adaptation et de la et la polyvalence !\nLa réactivité et la souplesse est au rendez vous avec Akram !",
  },
  {
    date: "2018-06-07",
    rating: 5,
    name: null,
    company: null,
    // Ends mid-word in the source: quote only the beginning.
    text: "Mr Akram Bakhouche est devenue un partenaire qui m'accompagne depuis maintenant plusieurs année sur tout les aspects technique du développement de la startup dont je suis le fondateur grâce à ses compétences large dans plusieurs domaine SEO, NETLIKING, SYSADMIN, et j'apprécie sa réactivité c'est le partenaire idéal sur ce genre de projet il fait preuve de beaucoup de patience et est très compréhensif et surtout cherche toujours a acquérir de nouvelles compétences qu'il n'hésite pas à profit",
  },
  {
    date: "2018-05-04",
    rating: 5,
    name: null,
    company: null,
    text: "Très rapide et efficace comme d’habitude! Merci et à bientôt",
  },
  {
    date: "2018-03-16",
    rating: 5,
    name: "Vanille",
    company: "Twistudio",
    text: "Akram est très réactif et à l'écoute. C'est toujours un plaisir.",
    quote: {
      fr: "Akram est très réactif et à l'écoute. C'est toujours un plaisir.",
      en: "Akram is very responsive and listens. It is always a pleasure.",
    },
  },
  {
    id: "good-practice",
    date: "2018-02-13",
    rating: 5,
    name: "Benjamin",
    company: "Attaché de Web",
    text: "Très bon technicien, travail rendu suivant les bonnes pratiques ce qui est rare...",
    quote: {
      fr: "Très bon technicien, travail rendu suivant les bonnes pratiques, ce qui est rare...",
      en: "A very good technician. The work follows good practice, which is rare...",
    },
  },
  {
    date: "2018-01-02",
    rating: 5,
    name: null,
    company: null,
    text: "Au top comme d'habitude!",
  },
  {
    id: "outage",
    date: "2017-12-20",
    rating: 5,
    name: null,
    company: null,
    text: "L'agence Studio Bross avec a sa tête Mr Akram est devenu un véritable partenaire a fil du temps avec qui je fais systématiquement appel sur tout mes projets tellement il répondent a mes attentes grâce sa polyvalence ça réactivité.\nPar exemple hier j'avais ma base de donnée Mongo Db qui était down durant une période de fort trafic sur mon site et il l'a remis en service quelques secondes après avoir ouvert un ticket.",
    quote: {
      fr: "[…] Par exemple, hier, j'avais ma base de données MongoDB qui était down durant une période de fort trafic sur mon site, et il l'a remise en service quelques secondes après avoir ouvert un ticket.",
      en: "[…] Yesterday, for example, my MongoDB database was down while my site was getting heavy traffic, and it was back in service a few seconds after a ticket was opened.",
    },
  },
  {
    date: "2017-10-31",
    rating: 5,
    name: null,
    company: null,
    text: "Un partenaire Fiable et de confiance sur qui je peux compter a tout moment il fait preuve d'un grande écoute de patience et beaucoup de sérieux il cherche toujours a satisfaire mes demandes avec une maitrise technique hors norme sur toute les technologie PHP, MYSQL, MONGODB, CODEIGNITER, LINUX, HTML5, CSS3, WEBRTC ce sui est essentiel pour la réussite de mon projet.",
  },
  {
    date: "2017-09-13",
    rating: 5,
    name: "Vanille",
    company: "Twistudio",
    text: "Un travail de qualité, répondant pleinement au cahier des charges !",
  },
  {
    date: "2017-09-08",
    rating: 5,
    name: "Nicolas",
    company: "My Retail Agency",
    text: "Très bon professionnel, très réactif.",
    quote: {
      fr: "Très bon professionnel, très réactif.",
      en: "Very professional, very responsive.",
    },
  },
  {
    date: "2017-09-06",
    rating: 5,
    name: null,
    company: null,
    text: "Tenace et à l'écoute, comme d'habitude on recommande vivement!",
  },
  {
    date: "2017-07-31",
    rating: 5,
    name: null,
    company: null,
    text: "J'ai contacté Studoi bross pour la réalisation d'une plateforme web de service de mise en relation avec plusieurs technologie API (google map, web Rtc,) et un algorithme complexe de recherche avancé permettant au client d'affiner ces résultat, et j'ai été très satisfait du résultat et du travail acharné fourni par cette équipe.\nAdministration de serveur, Linux, Debian Application PHP, Javascript, HTML 5,base de donné Mysql, Mongo DB",
  },
  {
    date: "2017-06-19",
    rating: 5,
    name: null,
    company: null,
    text: "Prestataire de qualité avec qui je travaille maintenant depuis plus de 4 ans, avec de très bonnes compétences en développement PHP7, CSS 3, HTML 5, et une bonne maitrise des bases de Données Mysql et Mongo DB et un bon niveau de maitrise en administration de serveur Linux Débian.\nje lui ai confié mon dernier projet et il a su le mener a bien du début jusqu'a la fin avec une maîtrise de chaque aspect du projet et un communication parfaite de chaque étapes.",
    quote: {
      fr: "Prestataire de qualité avec qui je travaille maintenant depuis plus de 4 ans […]. Je lui ai confié mon dernier projet et il a su le mener à bien du début jusqu'à la fin, avec une maîtrise de chaque aspect du projet et une communication parfaite de chaque étape.",
      en: "A quality contractor I have been working with for more than 4 years now […]. I handed over my latest project, and it was carried through from start to finish, with every aspect under control and perfect communication at each stage.",
    },
  },
  {
    date: "2017-06-02",
    rating: 4,
    name: null,
    company: null,
    text: "Nous sommes très satisfaits de l'implication de Akram sur ce projet au délai très serré.",
  },
  {
    date: "2017-02-15",
    rating: 5,
    name: null,
    company: null,
    text: "Excellent travail beaucoup de communication tout au long de la mission,\nla mission était complexe mais Akram a compris tous les enjeux de celle ci afin de répondre au problématique avec son équipe.\nje recommande vivement leurs service.\net à bientôt pour une prochaine mission.",
  },
  {
    id: "rare-gem",
    date: "2016-12-02",
    rating: 5,
    name: null,
    company: null,
    text: "Nous avons trouver en Akram un partenaire d'une réactivité et d'une fiabilité remarquable, après de nombreuses expérience frustrantes avec d'autre développeurs presta (type: c'est pas possible, c'est trop compliqué, je ne peux plus tenir les délais annoncés) Nous avons l'impression d'avoir trouvé la perle rare!\nEncore merci!",
    quote: {
      fr: "Nous avons trouvé en Akram un partenaire d'une réactivité et d'une fiabilité remarquables, après de nombreuses expériences frustrantes avec d'autres développeurs Presta (type : c'est pas possible, c'est trop compliqué, je ne peux plus tenir les délais annoncés). Nous avons l'impression d'avoir trouvé la perle rare ! Encore merci !",
      en: "In Akram we found a remarkably responsive and reliable partner, after many frustrating experiences with other Presta developers (the kind who say: it's not possible, it's too complicated, I can't meet the deadline after all). We feel we have found a rare gem! Thanks again!",
    },
  },
  {
    date: "2016-10-28",
    rating: 5,
    name: null,
    company: null,
    text: "Encore une fois Akram a su être patient, polyvalent et extrêmement précis quant aux tâches que nous lui avons confiées.\nUn grand merci, et à très bientôt pour une nouvelle collaboration.",
  },
  {
    date: "2016-10-05",
    rating: 5,
    name: null,
    company: null,
    text: "Très réactif, travail parfait, merci!",
  },
  {
    date: "2016-08-11",
    rating: 5,
    name: null,
    company: null,
    text: "Toujours aussi sérieux.",
  },
  {
    id: "syana",
    date: "2016-07-06",
    rating: 5,
    name: "Nethel",
    company: "Syana SASU",
    text: "Nous avions une demande nécessitant compétences en Javascript et bonne maîtrise de Prestashop. Akram s'est montré à la hauteur de nos exigences. Il est ultra réactif et maîtrise son sujet. Nous le recommandons vivement !",
    quote: {
      fr: "Nous avions une demande nécessitant compétences en JavaScript et bonne maîtrise de PrestaShop. Akram s'est montré à la hauteur de nos exigences. Il est ultra réactif et maîtrise son sujet. Nous le recommandons vivement !",
      en: "We had a request that called for JavaScript skills and a good command of PrestaShop. Akram lived up to our requirements: extremely responsive, and on top of the subject. We highly recommend Akram!",
    },
  },
  {
    date: "2016-05-27",
    rating: 4,
    name: null,
    company: null,
    text: "A recommander sans hésiter",
  },
  {
    date: "2016-05-24",
    rating: 5,
    name: null,
    company: null,
    text: "Deuxième mission avec Akram qui s'est aussi bien déroulée que la précédente, cette fois-ci pour le référencement.",
  },
  {
    date: "2016-05-19",
    rating: 4,
    name: null,
    company: null,
    text: "Mr Akram m'a accompagné tout le temps du dev, questions, précisions pour que le travail soit conforme à mes souhaits.",
  },
  {
    id: "presta-rigour",
    date: "2016-04-28",
    rating: 5,
    name: null,
    company: null,
    text: "Akram a été très professionnel et réactif quant à nos nombreuses demandes et imprévus.\nTravail propre et rigoureux.\nExcellente maîtrise de Prestashop pour e-commerce.\nNous le recommandons vivement et allons retravailler avec lui très prochainement!",
    quote: {
      fr: "Akram a été très professionnel et réactif quant à nos nombreuses demandes et imprévus. Travail propre et rigoureux. Excellente maîtrise de PrestaShop pour e-commerce. Nous le recommandons vivement et allons retravailler avec lui très prochainement !",
      en: "Akram was very professional and responsive through our many requests and surprises. Clean, rigorous work. Excellent command of PrestaShop for e-commerce. We highly recommend Akram and will be working together again very soon!",
    },
  },
  {
    date: "2016-03-29",
    rating: 5,
    name: "Natacha",
    company: "WYSIWYG",
    text: "Akram a bien géré mes différentes problématiques, est très souple et sait se rendre disponible en cas d'urgence.\nJe retravaillerais volontiers avec lui dans un avenir proche.",
    quote: {
      fr: "Akram a bien géré mes différentes problématiques, est très souple et sait se rendre disponible en cas d'urgence. Je retravaillerais volontiers avec lui dans un avenir proche.",
      en: "Akram handled my various issues well, is very flexible, and makes time when something is urgent. I would gladly work together again in the near future.",
    },
  },
  {
    date: "2016-02-03",
    rating: 4,
    name: "Laurent",
    company: "Diving in Web",
    text: "Très bon travail, suivi, écoute et réactivité.",
    quote: {
      fr: "Très bon travail, suivi, écoute et réactivité.",
      en: "Very good work, follow-up, listening and responsiveness.",
    },
  },
];

const SHOWN = REVIEWS.filter((review) => review.quote);

/** Every review shown on the site: the ones about PrestaShop first, then newest first. */
export function shownReviews(): Review[] {
  // \b, because "prestation" and "prestataire" are in half of them.
  const aboutPrestaShop = (review: Review) => (/\bpresta(shop)?\b/i.test(review.text) ? 0 : 1);
  return [...SHOWN].sort((a, b) => aboutPrestaShop(a) - aboutPrestaShop(b));
}

/** The reviews a page asks for, in the order it asks for them. A wrong id throws at build. */
export function reviewsById(ids: readonly string[]): Review[] {
  return ids.map((id) => {
    const review = SHOWN.find((candidate) => candidate.id === id);
    if (!review) throw new Error(`No review to show with the id "${id}"`);
    return review;
  });
}
