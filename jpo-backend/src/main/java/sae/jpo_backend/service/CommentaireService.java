package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.avis.CommentaireRequest;
import sae.jpo_backend.dto.avis.CommentaireResponse;
import sae.jpo_backend.dto.avis.EvenementAvisResponse;
import sae.jpo_backend.entity.Commentaire;
import sae.jpo_backend.entity.Evenement;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.repository.CommentaireRepository;
import sae.jpo_backend.repository.EvenementRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommentaireService {

    private final CommentaireRepository commentaireRepository;
    private final EvenementRepository evenementRepository;

    public CommentaireService(
            CommentaireRepository commentaireRepository,
            EvenementRepository evenementRepository
    ) {
        this.commentaireRepository = commentaireRepository;
        this.evenementRepository = evenementRepository;
    }

    @Transactional(readOnly = true)
    public EvenementAvisResponse listerAvisEvenement(Long idEvenement) {
        Evenement evenement = evenementRepository.findById(idEvenement)
                .filter(e -> Boolean.TRUE.equals(e.getPublie()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable ou non publié"));

        List<CommentaireResponse> commentaires = commentaireRepository
                .findByEvenementIdEvenementOrderByDateCommentaireDesc(idEvenement).stream()
                .map(CommentaireResponse::fromEntity)
                .toList();

        Double noteMoyenne = commentaireRepository.avgNoteByEvenement(idEvenement);

        return new EvenementAvisResponse(
                evenement.getIdEvenement(),
                evenement.getTitre(),
                noteMoyenne,
                commentaires.size(),
                commentaires
        );
    }

    @Transactional
    public CommentaireResponse ajouterCommentaire(Utilisateur participant, CommentaireRequest req) {
        if (!Boolean.TRUE.equals(participant.getPresence())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Votre présence à la JPO doit être validée avant de laisser un commentaire"
            );
        }

        Evenement evenement = evenementRepository.findById(req.idEvenement())
                .filter(e -> Boolean.TRUE.equals(e.getPublie()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable ou non publié"));

        Commentaire c = new Commentaire();
        c.setEvenement(evenement);
        c.setUtilisateur(participant);
        c.setContenu(req.contenu().trim());
        c.setNote(req.note());
        c.setDateCommentaire(LocalDateTime.now());

        return CommentaireResponse.fromEntity(commentaireRepository.save(c));
    }

    @Transactional(readOnly = true)
    public List<CommentaireResponse> adminListerTous() {
        return commentaireRepository.findAll().stream()
                .sorted((a, b) -> b.getDateCommentaire().compareTo(a.getDateCommentaire()))
                .map(CommentaireResponse::fromEntity)
                .toList();
    }

    @Transactional
    public void supprimerCommentaire(Long idCommentaire) {
        if (!commentaireRepository.existsById(idCommentaire)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commentaire introuvable");
        }
        commentaireRepository.deleteById(idCommentaire);
    }
}