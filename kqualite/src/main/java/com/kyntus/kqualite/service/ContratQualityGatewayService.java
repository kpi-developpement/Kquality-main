package com.kyntus.kqualite.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;

/**
 * Passerelle vers l'API d'intégration de l'application ContratQuality Partenaire.
 * L'API distante calcule les indicateurs RACC / SAV, les bonus / malus et produit l'export Excel ;
 * Kquality ne fait que relayer les réponses (le cloisonnement par partenaire est fait par l'appelant).
 */
@Service
public class ContratQualityGatewayService {

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;

    public ContratQualityGatewayService(
            @Value("${cq.partenaire.api-url:http://10.10.10.25:6355/api/v1/integration}") String baseUrl,
            @Value("${cq.partenaire.api-key:}") String apiKey) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(60_000);
        this.restTemplate = new RestTemplate(factory);
        this.baseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
    }

    public JsonNode periods() {
        return getJson(UriComponentsBuilder.fromHttpUrl(baseUrl + "/periods").toUriString());
    }

    public JsonNode catalog() {
        return getJson(UriComponentsBuilder.fromHttpUrl(baseUrl + "/catalog").toUriString());
    }

    public JsonNode scorecards(String period, String partenaire) {
        UriComponentsBuilder b = UriComponentsBuilder.fromHttpUrl(baseUrl + "/scorecards/{period}");
        if (partenaire != null && !partenaire.isBlank()) b.queryParam("partenaire", partenaire);
        return getJson(b.buildAndExpand(period).encode().toUriString());
    }

    public JsonNode technicians(String period, String partenaire) {
        String uri = UriComponentsBuilder.fromHttpUrl(baseUrl + "/technicians/{period}")
                .queryParam("partenaire", partenaire)
                .buildAndExpand(period).encode().toUriString();
        return getJson(uri);
    }

    public ExportPayload export(String period, String partenaire) {
        UriComponentsBuilder b = UriComponentsBuilder.fromHttpUrl(baseUrl + "/export/{period}");
        if (partenaire != null && !partenaire.isBlank()) b.queryParam("partenaire", partenaire);
        try {
            ResponseEntity<byte[]> res = restTemplate.exchange(
                    b.buildAndExpand(period).encode().toUriString(), HttpMethod.GET,
                    new HttpEntity<>(headers(MediaType.APPLICATION_OCTET_STREAM)), byte[].class);
            String disposition = res.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION);
            return new ExportPayload(filenameFrom(disposition, period), res.getBody() == null ? new byte[0] : res.getBody());
        } catch (HttpStatusCodeException e) {
            throw translate(e);
        } catch (ResourceAccessException e) {
            throw unreachable();
        }
    }

    private JsonNode getJson(String uri) {
        try {
            return restTemplate.exchange(uri, HttpMethod.GET, new HttpEntity<>(headers(MediaType.APPLICATION_JSON)), JsonNode.class).getBody();
        } catch (HttpStatusCodeException e) {
            throw translate(e);
        } catch (ResourceAccessException e) {
            throw unreachable();
        }
    }

    private HttpHeaders headers(MediaType accept) {
        HttpHeaders h = new HttpHeaders();
        h.setAccept(List.of(accept, MediaType.APPLICATION_JSON));
        if (!apiKey.isEmpty()) h.set("X-Api-Key", apiKey);
        return h;
    }

    private static ResponseStatusException translate(HttpStatusCodeException e) {
        if (e.getStatusCode().value() == 404) {
            return new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune donnée ContratQuality pour cette demande.");
        }
        if (e.getStatusCode().value() == 401) {
            return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Clé d'intégration ContratQuality refusée.");
        }
        return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Le service ContratQuality a répondu une erreur.");
    }

    private static ResponseStatusException unreachable() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Le service ContratQuality est injoignable pour le moment.");
    }

    private static String filenameFrom(String disposition, String period) {
        if (disposition != null) {
            int i = disposition.indexOf("filename=");
            if (i >= 0) {
                String name = disposition.substring(i + 9).replace("\"", "").trim();
                int semi = name.indexOf(';');
                if (semi >= 0) name = name.substring(0, semi);
                if (!name.isBlank()) return name;
            }
        }
        return "ContratQualite_" + period + ".xlsx";
    }

    public record ExportPayload(String filename, byte[] bytes) {}
}
