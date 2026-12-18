package com.kyntus.kqualite.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.kyntus.kqualite.domain.Role;
import com.kyntus.kqualite.domain.Utilisateur;
import com.kyntus.kqualite.dto.ApiResponse;
import com.kyntus.kqualite.service.ContratQualityGatewayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

/**
 * Indicateurs ContratQuality Partenaire (RACC, SAV, bonus / malus, techniciens, export)
 * servis depuis l'API d'intégration de l'application ContratQuality.
 * Un PARTENAIRE ne voit que sa propre fiche ; ADMIN et PILOTE voient tout le classement.
 */
@RestController
@RequestMapping("/api/v1/contrat-quality")
@RequiredArgsConstructor
public class ContratQualityPartenaireController {

    private static final Pattern PERIOD = Pattern.compile("^\\d{4}-(0[1-9]|1[0-2])$");

    private final ContratQualityGatewayService gateway;

    @GetMapping("/periods")
    public ResponseEntity<ApiResponse<JsonNode>> periods() {
        currentUser();
        return ResponseEntity.ok(ApiResponse.success(gateway.periods(), "Périodes ContratQuality"));
    }

    @GetMapping("/scorecards")
    public ResponseEntity<ApiResponse<JsonNode>> scorecards(@RequestParam String period,
                                                            @RequestParam(required = false) String partenaire) {
        String scope = scopeFor(currentUser(), partenaire);
        return ResponseEntity.ok(ApiResponse.success(gateway.scorecards(checkPeriod(period), scope), "Fiches ContratQuality"));
    }

    @GetMapping("/technicians")
    public ResponseEntity<ApiResponse<JsonNode>> technicians(@RequestParam String period,
                                                             @RequestParam(required = false) String partenaire) {
        String scope = scopeFor(currentUser(), partenaire);
        if (scope == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choisissez un partenaire.");
        return ResponseEntity.ok(ApiResponse.success(gateway.technicians(checkPeriod(period), scope), "Techniciens ContratQuality"));
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export(@RequestParam String period,
                                         @RequestParam(required = false) String partenaire) {
        String scope = scopeFor(currentUser(), partenaire);
        ContratQualityGatewayService.ExportPayload file = gateway.export(checkPeriod(period), scope);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.filename(), StandardCharsets.UTF_8).build().toString())
                .header(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, HttpHeaders.CONTENT_DISPOSITION)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(file.bytes());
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

    /** Un partenaire est toujours limité à sa propre entreprise, quel que soit le paramètre reçu. */
    private static String scopeFor(Utilisateur user, String requested) {
        if (user.getRole() == Role.PARTENAIRE) {
            if (user.getPartenaire() == null || user.getPartenaire().getNomEntreprise() == null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Aucun partenaire n'est rattaché à ce compte.");
            }
            return user.getPartenaire().getNomEntreprise();
        }
        return requested == null || requested.isBlank() ? null : requested.trim();
    }

    private static String checkPeriod(String period) {
        if (period == null || !PERIOD.matcher(period).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Période invalide (format attendu AAAA-MM).");
        }
        return period;
    }
}
