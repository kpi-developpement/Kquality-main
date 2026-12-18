package com.kyntus.kqualite.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Lit l'API des pénalités par intervention (toutes entreprises, toutes périodes) et garde
 * le résultat en mémoire une minute : les pages Kquality filtrent ensuite par mois et par partenaire.
 */
@Service
public class PenaliteInterventionGatewayService {

    private static final int PAGE_SIZE = 5000;
    private static final int MAX_PAGES = 200;
    private static final long CACHE_MS = 60_000;

    private final RestTemplate restTemplate;
    private final String endpoint;

    private volatile List<PenaltyLine> cache = null;
    private volatile long cachedAt = 0;

    public PenaliteInterventionGatewayService(
            @Value("${penalites.api-url:http://10.10.10.25:2863/api/penalites/interventions}") String endpoint) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(60_000);
        this.restTemplate = new RestTemplate(factory);
        this.endpoint = endpoint;
    }

    public List<PenaltyLine> allLines() {
        List<PenaltyLine> current = cache;
        if (current != null && System.currentTimeMillis() - cachedAt < CACHE_MS) return current;
        synchronized (this) {
            if (cache != null && System.currentTimeMillis() - cachedAt < CACHE_MS) return cache;
            List<PenaltyLine> fresh = fetchAll();
            cache = List.copyOf(fresh);
            cachedAt = System.currentTimeMillis();
            return cache;
        }
    }

    private List<PenaltyLine> fetchAll() {
        List<PenaltyLine> lines = new ArrayList<>();
        int page = 1;
        int pages = 1;
        try {
            do {
                String uri = UriComponentsBuilder.fromHttpUrl(endpoint)
                        .queryParam("page", page)
                        .queryParam("par_page", PAGE_SIZE)
                        .toUriString();
                JsonNode body = restTemplate.getForObject(uri, JsonNode.class);
                if (body == null) break;
                JsonNode rows = body.path("lignes");
                if (rows.isArray()) {
                    for (JsonNode r : rows) {
                        lines.add(new PenaltyLine(
                                text(r, "entreprise"),
                                text(r, "mois"),
                                text(r, "feuille"),
                                text(r, "id_intervention"),
                                text(r, "kyn"),
                                r.path("montant").asDouble(0)));
                    }
                }
                pages = Math.max(1, body.path("meta").path("pages").asInt(1));
                if (!rows.isArray() || rows.isEmpty()) break;
                page++;
            } while (page <= pages && page <= MAX_PAGES);
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Le service des pénalités est injoignable pour le moment.");
        }
        return lines;
    }

    private static String text(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : v.asText();
    }

    /** Comparaison de noms d'entreprise sans accents, casse ni ponctuation. */
    public static String normalize(String value) {
        if (value == null) return "";
        return Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^A-Za-z0-9]", "")
                .toUpperCase(Locale.ROOT);
    }

    public record PenaltyLine(String entreprise, String mois, String feuille, String idIntervention, String kyn, double montant) {}
}
