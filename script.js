
const JEUX = {
    majuscules: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    minuscules: "abcdefghijklmnopqrstuvwxyz",
    chiffres: "0123456789",
    symboles: "!@#$%^&*()-_=+[]{};:,.<>?/~"
};
 
const champLongueur = document.getElementById("longueur");
const champMotDePasse = document.getElementById("mot-de-passe");
const boutonGenerer = document.getElementById("bouton-generer");
const boutonCopier = document.getElementById("bouton-copier");
const message = document.getElementById("message");
const force = document.getElementById("force");
const cases = Object.keys(JEUX).map(id => document.getElementById(id));
 
boutonCopier.disabled = true;
 
function aleatoire(max) {
    const limite = Math.floor(0x100000000 / max) * max;
    const tampon = new Uint32Array(1);
    do { crypto.getRandomValues(tampon); } while (tampon[0] >= limite);
    return tampon[0] % max;
}
 
function melanger(tableau) {
    for (let i = tableau.length - 1; i > 0; i--) {
        const j = aleatoire(i + 1);
        [tableau[i], tableau[j]] = [tableau[j], tableau[i]];
    }
    return tableau;
}
 
function afficherMessage(texte, erreur = false) {
    message.textContent = texte;
    message.classList.toggle("erreur", erreur);
}
 
function estimerForce(longueur, tailleAlphabet) {
    const entropie = longueur * Math.log2(tailleAlphabet);
    let niveau, libelle;
    if (entropie < 50) { niveau = "faible"; libelle = "Faible"; }
    else if (entropie < 80) { niveau = "moyen"; libelle = "Moyenne"; }
    else { niveau = "fort"; libelle = "Forte"; }
    force.dataset.niveau = niveau;
    force.textContent = `Force estimée : ${libelle} (${Math.round(entropie)} bits)`;
}
 
function genererMotDePasse() {
    const longueur = parseInt(champLongueur.value, 10);
    const min = parseInt(champLongueur.min, 10);
    const max = parseInt(champLongueur.max, 10);
 
    if (Number.isNaN(longueur) || longueur < min || longueur > max) {
        afficherMessage(`Choisissez une longueur entre ${min} et ${max}.`, true);
        return;
    }
 
    const jeuxChoisis = cases.filter(c => c.checked).map(c => JEUX[c.id]);
    if (jeuxChoisis.length === 0) {
        afficherMessage("Cochez au moins un type de caractères.", true);
        return;
    }
     if (longueur < jeuxChoisis.length) {
        afficherMessage("La longueur est trop courte pour les options choisies.", true);
        return;
    }
 
    const alphabet = jeuxChoisis.join("");
 
    // Au moins un caractère de chaque type coché, puis on complète
    const caracteres = jeuxChoisis.map(jeu => jeu[aleatoire(jeu.length)]);
    while (caracteres.length < longueur) {
        caracteres.push(alphabet[aleatoire(alphabet.length)]);
    }
 
    champMotDePasse.value = melanger(caracteres).join("");
    boutonCopier.disabled = false;
    afficherMessage("Nouveau mot de passe généré.");
    estimerForce(longueur, alphabet.length);
}
 
async function copierMotDePasse() {
    if (!champMotDePasse.value) return;
    try {
        await navigator.clipboard.writeText(champMotDePasse.value);
        afficherMessage("Mot de passe copié dans le presse-papiers.");
    } catch {
        champMotDePasse.select();
        afficherMessage("Copie impossible : sélectionnez le texte et copiez-le manuellement.", true);
    }
}
 
boutonGenerer.addEventListener("click", genererMotDePasse);
boutonCopier.addEventListener("click", copierMotDePasse);