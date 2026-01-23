import { Component } from '@angular/core';
import { FixedModule } from '../../Fixed_module';

@Component({
  selector: 'app-faq-page',
  imports: [FixedModule],
  templateUrl: './faq-page.component.html',
  styleUrl: './faq-page.component.scss'
})
export class FaqPageComponent {
    // J'ai changé le préfixe pour 'SPACE_VIEW' pour rester cohérent, 
    // penses à mettre à jour ton fichier de traduction json ou remets 'NEXT_GAME' si tu préfères.
    public fixedPathTranslate: string = 'SPACE_VIEW.FAQ.';

    public faqList: any[] = [
        {
            question: "D'où proviennent les images affichées ?",
            answer: "Toutes les images proviennent directement des archives officielles de la <b>NASA</b> via leurs APIs publiques (APOD et Image Library).",
        },
        {
            question: "Comment créer un compte d'explorateur ?",
            answer: "Cliquez sur le bouton <b>\"Créer un compte\"</b> sur la page d'accueil, remplissez vos informations de cosmonaute et validez pour commencer votre voyage.",
        },
        {
            question: "Je n'arrive pas à accéder à ma galerie, que faire ?",
            answer: "Vérifiez vos identifiants. Si vous avez oublié votre mot de passe, utilisez le lien <b>\"Mot de passe oublié\"</b> sur la page de connexion pour recevoir un lien de réinitialisation.",
        },
        {
            question: "Comment rechercher un astre spécifique (ex: Mars, Orion) ?",
            answer: "Une fois dans la Galerie, utilisez la <b>barre de recherche</b> (Cockpit). Pour de meilleurs résultats, essayez des termes en anglais (ex: 'Moon', 'Black Hole').",
        },
        {
            question: "Est-ce que l'application est gratuite ?",
            answer: "Oui, l'exploration de l'univers est gratuite. L'accès aux données de la NASA est public et notre application ne demande aucun paiement.",
        },
        {
            question: "Puis-je sauvegarder des images dans mes favoris ?",
            answer: "Absolument ! Connectez-vous, puis cliquez sur l'icône <b>\"Cœur\"</b> ou <b>\"Sauvegarder\"</b> sur une image pour l'ajouter à votre collection personnelle.",
        },
        {
            question: "Les images sont-elles en Haute Définition (HD) ?",
            answer: "La plupart des images sont disponibles en haute qualité. Cliquez sur une image pour voir les détails et accéder aux options d'agrandissement.",
        },
        {
            question: "L'application fonctionne-t-elle sur mobile ?",
            answer: "Oui, Space View est entièrement responsive. Vous pouvez explorer l'univers depuis votre smartphone, votre tablette ou votre ordinateur de bord.",
        },
        {
            question: "Puis-je télécharger les images ?",
            answer: "Oui, les images de la NASA sont généralement libres de droits pour un usage personnel. Vous pouvez les enregistrer directement depuis votre navigateur.",
        },
        {
            question: "Comment signaler un bug d'affichage ?",
            answer: "Si une image ne charge pas ou si vous rencontrez une erreur, contactez notre centre de contrôle via la page <b>\"Connect Us\"</b>.",
        },
        {
            question: "Comment modifier mes informations personnelles ?",
            answer: "Accédez à votre profil en cliquant sur votre avatar en haut à droite. Vous pourrez y modifier votre pseudo, votre email et votre mot de passe.",
        },
        {
            question: "Mes données sont-elles sécurisées ?",
            answer: "Vos données de connexion sont cryptées et nous n'utilisons votre email que pour l'authentification et les communications essentielles du service.",
        }
    ];

    public activeIndex: number = -1;
    
    public toggleFaq(index: number) {
        this.activeIndex = this.activeIndex === index ? -1 : index;
    }
}