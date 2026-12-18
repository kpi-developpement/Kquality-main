package com.kyntus.kqualite.controller;

import com.kyntus.kqualite.domain.Role;
import com.kyntus.kqualite.domain.Utilisateur;
import com.kyntus.kqualite.dto.ApiResponse;
import com.kyntus.kqualite.service.PenaliteInterventionGatewayService;
import com.kyntus.kqualite.service.PenaliteInterventionGatewayService.PenaltyLine;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/**
 * Pénalités par intervention, servies depuis l'API externe des pénalités.
 * Un PARTENAIRE ne reçoit que les lignes de sa propre entreprise ; ADMIN et PILOTE reçoivent tout.
 */
@RestController
@RequestMapping("/api/v1/penalites-interventions")
@RequiredArgsConstructor
public class PenaliteInterventionController {

    private final PenaliteInterventionGatewayService gateway;

    @GetMapping
    public ResponseEntity<ApiResponse<PenaltyPeriodDto>> list(@RequestParam(required = false) String mois) {
        Utilisateur user = currentUser();
        String scope = null;
        if (user.getRole() == Role.PARTENAIRE) {
            if (user.getPartenaire() == null || user.getPartenaire().getNomEntreprise() == null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Aucun partenaire n'est rattaché à ce compte.");
            }
            scope = PenaliteInterventionGatewayService.normalize(user.getPartenaire().getNomEntreprise());
        }
        final String wanted = scope;

        List<PenaltyLine> scoped = gateway.allLines().stream()
                .filter(l -> wanted == null || wanted.equals(PenaliteInterventionGatewayService.normalize(l.entreprise())))
                .toList();

        List<String> months = scoped.stream().map(PenaltyLine::mois).filter(Objects::nonNull)
                .distinct().sorted(Comparator.reverseOrder()).toList();
        String period = mois != null && !mois.isBlank() ? mois.trim() : months.isEmpty() ? null : months.get(0);

        List<PenaltyLine> lines = scoped.stream()
                .filter(l -> period != null && period.equals(l.mois()))
                .sorted(Comparator.comparingDouble(PenaltyLine::montant).reversed()
                        .thenComparing(l -> l.idIntervention() == null ? "" : l.idIntervention()))
                .toList();

        String label = wanted == null ? "toutes" : user.getPartenaire().getNomEntreprise();
        return ResponseEntity.ok(ApiResponse.success(new PenaltyPeriodDto(label, period, months, lines), "Pénalités par intervention"));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Void>> onError(ResponseStatusException e) {
        int status = e.getStatusCode().value();
        return ResponseEntity.status(status).body(ApiResponse.error(status, e.getReason()));
    }

    private static Utilisateur currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Utilisateur user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expirée, reconnectez-vous.");
        }
        return user;
    }

    public record PenaltyPeriodDto(String entreprise, String mois, List<String> moisDisponibles, List<PenaltyLine> lignes) {}
}
