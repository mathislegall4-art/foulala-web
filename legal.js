/* Textes légaux : brouillons à faire relire par un juriste avant toute mise en ligne */
const TC='[à compléter]',LG0={
conf:['Confidentialité',[['Dans cette maquette','Rien ne quitte ton navigateur. Il n\'y a ni compte, ni serveur, ni publicité, ni outil de mesure. La suite décrit la vraie appli.'],
 ['Qui est responsable',`${TC} : nom, adresse et mail de l'éditeur.`],
 ['Ce que l\'appli garde',['Ton prénom et ta photo, si tu en mets une','Tes sorties : trace GPS, temps, distance','Tes séances de muscu, tes objectifs et tes commentaires','Tes réponses au coach, dont tes goûts et, avec ton accord, ta santé']],
 ['Pourquoi',['Faire marcher l\'appli : enregistrer, afficher, partager avec tes potes','Adapter les séances et les repas, si tu utilises le coach','Rien d\'autre : tes données ne sont ni vendues, ni utilisées pour de la publicité']],
 ['Ta position','Elle sert seulement pendant une sortie. Le partage en direct est éteint au départ, tu choisis avec qui, et il s\'arrête tout seul à la fin. Les 200 premiers et derniers mètres sont cachés aux autres.'],
 ['Ta santé','Ce sont des données sensibles. L\'appli te demande un accord à part, et tu peux le reprendre à tout moment dans les réglages du coach.'],
 ['Qui voit quoi','Tes potes acceptés voient tes activités. Personne d\'autre. Tu peux aussi tout garder pour toi.'],
 ['Combien de temps',`Tant que ton compte existe. Si tu le supprimes, tout est effacé sous ${TC} jours.`],
 ['Tes droits',`Voir, corriger, récupérer ou effacer tes données : dans Réglages, ou en écrivant à ${TC}. Si la réponse ne te va pas, tu peux saisir la CNIL, sur cnil.fr.`],
 ['Ton âge','À partir de 15 ans. En dessous, il faut l\'accord d\'un parent.'],
 ['Cookies','Aucun cookie de suivi. L\'appli garde juste tes réglages sur ton appareil pour fonctionner.']]],
cgu:['Conditions d\'utilisation',[['L\'essentiel','Foulala sert à suivre ton sport, seul ou avec tes potes. En l\'utilisant, tu acceptes ces règles.'],
 ['Éditeur',`${TC} : nom, statut, adresse, numéro SIRET, hébergeur.`],
 ['Ton compte','Un compte par personne, à partir de 15 ans. Tu gardes ton mot de passe pour toi.'],
 ['Sport et santé','L\'appli donne des conseils généraux. Elle ne remplace ni un médecin, ni un kiné, ni un coach diplômé, ni un diététicien. Arrête-toi si tu as mal. En cas de douleur dans la poitrine ou de malaise, appelle le 15 ou le 112.'],
 ['Sur la route','Respecte le code de la route et regarde devant toi, pas ton téléphone.'],
 ['Ce que tu publies',['Tes photos et tes textes restent à toi','Rien d\'insultant, de haineux, de choquant ou de mensonger','Pas de photo de quelqu\'un sans son accord','Un contenu signalé peut être retiré, un compte peut être fermé']],
 ['Foulala Coach','4,99 € par mois après l\'essai gratuit. L\'abonnement se renouvelle chaque mois. Tu l\'arrêtes quand tu veux dans les réglages de ton magasin d\'applis, et tu gardes l\'accès jusqu\'à la fin du mois payé.'],
 ['Rétractation',`${TC} : délai légal de 14 jours et façon de l'exercer selon le magasin d'applis.`],
 ['Si ça ne marche pas',`L'appli peut avoir des pannes ou des erreurs de GPS. Écris à ${TC}.`],
 ['En cas de désaccord',`Le droit français s'applique. ${TC} : médiateur de la consommation.`]]]};
V.legal=()=>{const[t,L]=LG0[U.a]||LG0.conf;return hd(t)+`<section class="sec leg"><p class="note al">Texte court pour un test entre amis. À faire relire par un juriste avant d'ouvrir l'appli à tous.</p>${L.map(([h,x])=>`<h2>${h}</h2>${Array.isArray(x)?`<ul class="dl">${x.map(y=>`<li>${y}</li>`).join('')}</ul>`:`<p>${x}</p>`}`).join('')}</section>`};
