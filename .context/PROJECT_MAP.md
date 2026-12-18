# Project: Kquality-main
_llm_extractor v3.0 · 2026-12-18 14:27 · 51 files · ~14,642 tokens_

> **How to read:** comments and import/using/package lines are stripped; files marked `[sig]` show signatures only: `{ … }` / `...` = body omitted; `[omitted]` = exists in the project but left out (token budget); `***` = redacted secret.

## Overview
**Stack:** Next.js 16, React 19, TypeScript, Framer Motion
**Files:** tsx 108, css 98, java 92, ts 28, yaml 3, md 2, dockerfile 2, json 2, js 1, xml 1, properties 1
**Manifests:**
- `k-qualite-front/package.json` — scripts: dev=`next dev` | build=`next build` | start=`next start` | lint=`eslint` · deps: @fontsource-variable/manrope@5.3.2, @fontsource-variable/playfair-display@5.3.1, framer-motion@15.0.3, lenis@1.3.31, lucide-react@1.94.0, next@16.3.0, react@19.2.8, react-dom@19.2.8, xlsx@0.18.5 · devDeps: @types/node, @types/react, @types/react-dom, eslint, eslint-config-next, typescript

### API endpoints
- **AdminCqPartenaireController**: POST /api/v1/admin/cq-partenaire/import (importCqPartenaire) · POST /api/v1/admin/cq-partenaire/import-sacli (importSacli) · POST /api/v1/admin/cq-partenaire/import-sarcli (importSarcli) · POST /api/v1/admin/cq-partenaire/import-incoherence-pto (importIncoherencePto) · POST /api/v1/admin/cq-partenaire/import-gem-nok (importGemNok) · POST /api/v1/admin/cq-partenaire/import-cadrage (importCadrage) · POST /api/v1/admin/cq-partenaire/import-taux-plainte (importTauxPlainte) · POST /api/v1/admin/cq-partenaire/import-sav (importSav) · GET /api/v1/admin/cq-partenaire (getCqPartenaire)
- **AdminErreurController**: GET /api/v1/admin/erreurs (getAllErreurs) · POST /api/v1/admin/erreurs/import (importErreurs) · POST /api/v1/admin/erreurs/import-multi-cq (importMultiCq) · POST /api/v1/admin/erreurs/import-single-cq (importSingleCq)
- **AdminKpiController**: GET /api/v1/admin/kpi/global (getVueGlobale)
- **AdminPurgeController**: DELETE /api/v1/admin/purge (purgeData)
- **AdminUserController**: GET /api/v1/admin/users (getAllUsers) · GET /api/v1/admin/users/partenaires (getPartenaires) · POST /api/v1/admin/users (createUser) · PUT /api/v1/admin/users/{id} (updateUser) · DELETE /api/v1/admin/users/{id} (deleteUser)
- **ArticleController**: POST /api/v1/articles (createArticle) · GET /api/v1/articles (getAllArticles) · GET /api/v1/articles/{id} (getArticleById) · POST /api/v1/articles/{id}/view (recordView) · GET /api/v1/articles/{id}/views (getArticleViews) · DELETE /api/v1/articles/{id} (deleteArticle)
- **AuthController**: POST /api/v1/auth/login (login) · POST /api/v1/auth/change-password (changePassword) · GET /api/v1/auth/test-db (testDb)
- **ContestationController**: POST /api/v1/contestations/deposer (deposerContestation) · GET /api/v1/contestations/toutes (getAllContestations) · GET /api/v1/contestations/count (countContestations) · POST /api/v1/contestations/{type}/{id}/traiter (traiterContestation)
- **ContratQualityPartenaireController**: GET /api/v1/contrat-quality/periods (periods) · GET /api/v1/contrat-quality/scorecards (scorecards) · GET /api/v1/contrat-quality/technicians (technicians) · GET /api/v1/contrat-quality/export (export)
- **CqDataController**: GET /api/v1/cq-data/partenaire/{partenaireId} (getCqDataPartenaire) · GET /api/v1/cq-data/admin (getCqDataAdmin) · GET /api/v1/cq-data/admin/partenaires-actifs (getPartenairesActifs) · POST /api/v1/cq-data/{id}/contester (contesterCqData)
- **CqPartenaireController**: GET /api/v1/cq-partenaire/partenaire/{partenaireId} (getCqPartenaire)
- **DashboardController**: GET /api/v1/dashboard/partenaire/{partenaireId} (getDashboard)
- **ErreurController**: GET /api/v1/erreurs/partenaire/{partenaireId} (getErreursByPartenaire) · GET /api/v1/erreurs/{id} (getErreurById) · POST /api/v1/erreurs/{id}/valider (validerErreur)
- **FileController**: GET /api/v1/files/{filename:.+} (getFile)
- **PenaliteInterventionController**: GET /api/v1/penalites-interventions (list)

### Front routes
- pages: `/` · `/accueil` · `/admin` · `/admin/blog` · `/admin/cq-data` · `/admin/cq-partenaire` · `/admin/erreurs` · `/admin/import` · `/admin/utilisateurs` · `/admin/vue-globale` · `/cq-details` · `/cq-partenaire` · `/cq-penalites` · `/dashboard` · `/dashboard/blog/[id]` · `/erreurs` · `/erreurs/[id]` · `/force-password-change` · `/login`

### Data models
Article, ArticleMedia, ArticleView, Contestation, CqData, CqLigneDetail, CqPartenaireKpi, Dossier, Erreur, ImportBatch, Partenaire, Penalite, RegleQualite, ResultatCQ, Technicien, Utilisateur

## Structure
```
Kquality-main/
  .github/workflows/ (1 files omitted)
  k-qualite-front/
    app/
      _components/PageEnterStage/ (2 files omitted)
      accueil/ (15 files omitted)
      admin/ (26 files omitted)
      cq-details/ (2 files omitted)
      cq-partenaire/ (1 files omitted)
      cq-penalites/ (1 files omitted)
      dashboard/ (8 files omitted)
      erreurs/ (10 files omitted)
      force-password-change/ (4 files omitted)
      login/ (6 files omitted)
      styles/ (4 files omitted)
      layout.tsx [sig]
      page.tsx
      PageTransition.module.css [omitted]
      fonts.ts [omitted]
      globals.css [omitted]
      template.tsx [omitted]
    components/ (127 files omitted)
    context/ (1 files omitted)
    lib/ (15 files omitted)
    services/
      api.ts [sig]
      apiService.ts [omitted]
    types/ (3 files omitted)
    README.md
    … +5 files omitted
  kqualite/
    src/
      main/
        java/com/kyntus/kqualite/
          config/ (3 files omitted)
          controller/
            AdminCqPartenaireController.java [sig]
            AdminErreurController.java [sig]
            AdminKpiController.java [sig]
            AdminPurgeController.java [sig]
            AdminUserController.java [sig]
            ArticleController.java [sig]
            AuthController.java [sig]
            ContestationController.java [sig]
            ContratQualityPartenaireController.java [sig]
            CqDataController.java [sig]
            CqPartenaireController.java [sig]
            DashboardController.java [sig]
            ErreurController.java [sig]
            FileController.java [sig]
            PenaliteInterventionController.java [sig]
          domain/
            Article.java
            ArticleMedia.java
            ArticleView.java
            Contestation.java
            CqData.java
            CqLigneDetail.java
            CqPartenaireKpi.java
            Dossier.java
            Erreur.java
            ImportBatch.java
            Partenaire.java
            Penalite.java
            RegleQualite.java
            ResultatCQ.java
            Role.java
            StatutErreur.java
            StatutPenalite.java
            Technicien.java
            Utilisateur.java
          dto/ (20 files omitted)
          exception/
            GlobalExceptionHandler.java [sig]
          repository/ (16 files omitted)
          security/
            JwtService.java [sig]
            JwtAuthenticationFilter.java [omitted]
          service/
            ArticleService.java [sig]
            ContestationService.java [sig]
            ContratQualityGatewayService.java [sig]
            DashboardService.java [sig]
            ErreurService.java [sig]
            KpiIntegrationService.java [sig]
            PartnerSyncService.java [sig]
            PenaliteInterventionGatewayService.java [sig]
            PurgeService.java [sig]
            UtilisateurService.java [sig]
            CqMultiSheetImportService.java [omitted]
            CqPartenaireImportService.java [omitted]
            ErreurImportService.java [omitted]
            KpiIsoleImportService.java [omitted]
          KqualiteApplication.java
        resources/ (2 files omitted)
      test/java/com/kyntus/kqualite/ (1 files omitted)
    Dockerfile [omitted]
    pom.xml [omitted]
  AGENTS.md [omitted]
  docker-compose.yml [omitted]
```

## Files

### k-qualite-front/README.md
````md
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
````

### k-qualite-front/app/layout.tsx · signatures only
```tsx
import type { Metadata } from "next";
import "./styles/tokens.css";
import "./globals.css";
import "./styles/page-surface.css";
import "./styles/hover-morph.css";
import "./styles/scroll-reveal.css";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/ToastProvider/ToastProvider";
import GuillocheDialBg from "@/components/backgrounds/GuillocheDialBg/GuillocheDialBg";
import MotionRuntime from "@/components/animations/MotionRuntime/MotionRuntime";
import ScrollProgressLine from "@/components/animations/ScrollProgressLine/ScrollProgressLine";
import RouteScrollReset from "@/components/animations/RouteScrollReset/RouteScrollReset";
import FloatingTooltipHost from "@/components/ui/FloatingTooltipHost/FloatingTooltipHost";
import { uiFont, displayFont } from "./fonts";

export const metadata: Metadata = {
  title: "K-Qualité | Portail Partenaires",
  description: "Portail de transparence qualité et pénalités",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) { … }
```

### k-qualite-front/app/page.tsx
```tsx
import { redirect } from 'next/navigation';

export default function RootPage() {
  redirect('/login');
}
```

### k-qualite-front/services/api.ts · signatures only
```ts
const BASE_URL = 'http://localhost:8256/api/v1';

export const fetchDashboardData = async (partenaireId: number) => { … };

export const fetchErreurs = async (partenaireId: number) => { … };
```

### kqualite/src/main/java/com/kyntus/kqualite/KqualiteApplication.java
```java
@SpringBootApplication
public class KqualiteApplication {

	public static void main(String[] args) {
		SpringApplication.run(KqualiteApplication.class, args);
	}

}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/AdminCqPartenaireController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/admin/cq-partenaire")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminCqPartenaireController {

    private final CqPartenaireImportService importService;
    private final KpiIsoleImportService kpiIsoleImportService;
    private final CqPartenaireKpiRepository repository;

    @PostMapping("/import")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importCqPartenaire(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/import-sacli")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importSacli(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/import-sarcli")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importSarcli(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/import-incoherence-pto")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importIncoherencePto(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/import-gem-nok")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importGemNok(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }
    @PostMapping("/import-cadrage")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importCadrage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }
    @PostMapping("/import-taux-plainte")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importTauxPlainte(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }
    @PostMapping("/import-sav")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importSav(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }
    @GetMapping
    public ResponseEntity<ApiResponse<List<CqPartenaireKpiDTO>>> getCqPartenaire(
            @RequestParam("month") int month,
            @RequestParam("year") int year,
            @RequestParam(value = "partenaireId", required = false) Long partenaireId) { … }

    private CqPartenaireKpiDTO mapToDTO(com.kyntus.kqualite.domain.CqPartenaireKpi c) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/AdminErreurController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/admin/erreurs")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminErreurController {

    private final ErreurImportService erreurImportService;
    private final CqMultiSheetImportService cqMultiSheetImportService;
    private final ErreurService erreurService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ErreurResponseDTO>>> getAllErreurs(
            @RequestParam(value = "partenaireId", required = false) Long partenaireId,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/import")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importErreurs(@RequestParam("file") MultipartFile file) { … }

    @PostMapping("/import-multi-cq")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importMultiCq(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/import-single-cq")
    public ResponseEntity<ApiResponse<ImportSummaryDTO>> importSingleCq(
            @RequestParam("file") MultipartFile file,
            @RequestParam("month") int month,
            @RequestParam("year") int year,
            @RequestParam("typeFeuille") String typeFeuille) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/AdminKpiController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/admin/kpi")
@CrossOrigin(originPatterns = "*", maxAge = 3600)
@RequiredArgsConstructor
public class AdminKpiController {

    private final KpiIntegrationService kpiIntegrationService;

    @GetMapping("/global")
    public ResponseEntity<ApiResponse<List<KpiArchiveDTO>>> getVueGlobale(
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/AdminPurgeController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/admin/purge")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminPurgeController {

    private final PurgeService purgeService;

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> purgeData(
            @RequestParam("target") String target,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/AdminUserController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/admin/users")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminUserController {

    private final UtilisateurService utilisateurService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<UtilisateurDTO>>> getAllUsers() { … }

    @GetMapping("/partenaires")
    public ResponseEntity<ApiResponse<List<PartenaireDTO>>> getPartenaires() { … }

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> createUser(@RequestBody UtilisateurDTO dto) { … }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> updateUser(@PathVariable Long id, @RequestBody UtilisateurDTO dto) { … }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/ArticleController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/articles")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ArticleController {

    private final ArticleService articleService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> createArticle(
            @RequestParam("titre") String titre,
            @RequestParam("contenu") String contenu,
            @RequestPart(value = "files", required = false) MultipartFile[] files) { … }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ArticleDTO>>> getAllArticles() { … }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ArticleDTO>> getArticleById(@PathVariable Long id) { … }

    @PostMapping("/{id}/view")
    public ResponseEntity<ApiResponse<Void>> recordView(@PathVariable Long id, @RequestHeader("Authorization") String token) { … }

    @GetMapping("/{id}/views")
    public ResponseEntity<ApiResponse<List<ArticleViewDTO>>> getArticleViews(@PathVariable Long id) { … }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteArticle(@PathVariable Long id) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/AuthController.java · signatures only
```java
@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AuthController {

    private final UtilisateurRepository utilisateurRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponseDTO>> login(@RequestBody AuthRequestDTO request) { … }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @RequestHeader("Authorization") String token,
            @RequestBody ChangePasswordRequestDTO request) { … }

    @GetMapping("/test-db")
    public ResponseEntity<String> testDb() { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/ContestationController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/contestations")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ContestationController {

    private final ContestationService contestationService;

    @PostMapping(value = "/deposer", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> deposerContestation(
            @RequestHeader(value = "X-Utilisateur-Id", defaultValue = "1") Long utilisateurId,
            @RequestParam("erreurId") Long erreurId,
            @RequestParam("motif") String motif,
            @RequestParam(value = "commentaire", required = false) String commentaire,
            @RequestPart(value = "file", required = false) MultipartFile file) { … }

    @GetMapping("/toutes")
    public ResponseEntity<ApiResponse<List<ContestationResponseDTO>>> getAllContestations() { … }

    @GetMapping("/count")
    public ResponseEntity<ApiResponse<Long>> countContestations(
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/{type}/{id}/traiter")
    public ResponseEntity<ApiResponse<Void>> traiterContestation(
            @PathVariable String type,
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Id", defaultValue = "99") Long adminId,
            @RequestBody TraitementRequestDTO request) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/ContratQualityPartenaireController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/contrat-quality")
@RequiredArgsConstructor
public class ContratQualityPartenaireController {

    private static final Pattern PERIOD = Pattern.compile("^\\d{4}-(0[1-9]|1[0-2])$");

    private final ContratQualityGatewayService gateway;

    @GetMapping("/periods")
    public ResponseEntity<ApiResponse<JsonNode>> periods() { … }

    @GetMapping("/scorecards")
    public ResponseEntity<ApiResponse<JsonNode>> scorecards(@RequestParam String period,
                                                            @RequestParam(required = false) String partenaire) { … }

    @GetMapping("/technicians")
    public ResponseEntity<ApiResponse<JsonNode>> technicians(@RequestParam String period,
                                                             @RequestParam(required = false) String partenaire) { … }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export(@RequestParam String period,
                                         @RequestParam(required = false) String partenaire) { … }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Void>> onError(ResponseStatusException e) { … }

    private static Utilisateur currentUser() { … }

    private static String scopeFor(Utilisateur user, String requested) { … }

    private static String checkPeriod(String period) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/CqDataController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/cq-data")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CqDataController {

    private final CqDataRepository cqDataRepository;

    @GetMapping("/partenaire/{partenaireId}")
    public ResponseEntity<ApiResponse<List<CqDataDTO>>> getCqDataPartenaire(
            @PathVariable Long partenaireId,
            @RequestParam("type") String typeFeuille,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<List<CqDataDTO>>> getCqDataAdmin(
            @RequestParam("type") String typeFeuille,
            @RequestParam("month") int month,
            @RequestParam("year") int year,
            @RequestParam(value = "partenaireId", required = false) Long partenaireId) { … }

    @GetMapping("/admin/partenaires-actifs")
    public ResponseEntity<ApiResponse<List<PartenaireDTO>>> getPartenairesActifs(
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @PostMapping("/{id}/contester")
    public ResponseEntity<ApiResponse<Void>> contesterCqData(@PathVariable Long id, @RequestBody Map<String, String> payload) { … }

    private CqDataDTO mapToDTO(CqData c) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/CqPartenaireController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/cq-partenaire")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CqPartenaireController {

    private final CqPartenaireKpiRepository repository;

    @GetMapping("/partenaire/{partenaireId}")
    public ResponseEntity<ApiResponse<List<CqPartenaireKpiDTO>>> getCqPartenaire(
            @PathVariable Long partenaireId,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    private CqPartenaireKpiDTO mapToDTO(CqPartenaireKpi c) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/DashboardController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/dashboard")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/partenaire/{partenaireId}")
    public ResponseEntity<ApiResponse<DashboardPartenaireDTO>> getDashboard(
            @PathVariable Long partenaireId,
            @RequestParam(defaultValue = "2026-08") String periodeMois) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/ErreurController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/erreurs")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ErreurController {

    private final ErreurService erreurService;

    @GetMapping("/partenaire/{partenaireId}")
    public ResponseEntity<ApiResponse<List<ErreurResponseDTO>>> getErreursByPartenaire(
            @PathVariable Long partenaireId,
            @RequestParam("month") int month,
            @RequestParam("year") int year) { … }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ErreurResponseDTO>> getErreurById(@PathVariable Long id) { … }

    @PostMapping("/{id}/valider")
    public ResponseEntity<ApiResponse<Void>> validerErreur(@PathVariable Long id) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/FileController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/files")
@CrossOrigin(origins = "*")
public class FileController {

    private final Path fileStorageLocation = Paths.get("uploads/preuves").toAbsolutePath().normalize();

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> getFile(@PathVariable String filename) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/controller/PenaliteInterventionController.java · signatures only
```java
@RestController
@RequestMapping("/api/v1/penalites-interventions")
@RequiredArgsConstructor
public class PenaliteInterventionController {

    private final PenaliteInterventionGatewayService gateway;

    @GetMapping
    public ResponseEntity<ApiResponse<PenaltyPeriodDto>> list(@RequestParam(required = false) String mois) { … }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Void>> onError(ResponseStatusException e) { … }

    private static Utilisateur currentUser() { … }

    public record PenaltyPeriodDto(String entreprise, String mois, List<String> moisDisponibles, List<PenaltyLine> lignes) {}
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Article.java
```java
@Entity
@Table(name = "articles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Article {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String contenu;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation;

    @OneToMany(mappedBy = "article", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ArticleMedia> medias = new ArrayList<>();
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/ArticleMedia.java
```java
@Entity
@Table(name = "article_medias")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArticleMedia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "media_url", nullable = false)
    private String mediaUrl;

    @Column(name = "media_type", nullable = false)
    private String mediaType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "article_id", nullable = false)
    private Article article;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/ArticleView.java
```java
@Entity
@Table(name = "article_views")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArticleView {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "article_id", nullable = false)
    private Article article;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partenaire_id", nullable = false)
    private Partenaire partenaire;

    @Column(name = "date_vue", nullable = false)
    private LocalDateTime dateVue;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Contestation.java
```java
@Entity
@Table(name = "contestations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contestation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String motif;

    @Column(length = 1000)
    private String commentaire;

    @Column(name = "piece_jointe_url")
    private String pieceJointeUrl;

    @Column(name = "date_depot", nullable = false)
    private LocalDateTime dateDepot;

    @Column(name = "commentaire_decision", length = 1000)
    private String commentaireDecision;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "erreur_id", nullable = false)
    private Erreur erreur;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "soumise_par_id", nullable = false)
    private Utilisateur soumisePar;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "traitee_par_id")
    private Utilisateur traiteePar;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/CqData.java
```java
@Entity
@Table(name = "cq_data")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CqData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "type_feuille", nullable = false)
    private String typeFeuille;

    @Column(name = "kyn", nullable = false)
    private String kyn;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partenaire_id", nullable = false)
    private Partenaire partenaire;

    @Column(name = "mois", nullable = false)
    private Integer mois;

    @Column(name = "annee", nullable = false)
    private Integer annee;

    @Column(name = "an_mois")
    private String anMois;

    @Column(name = "reference")
    private String reference;

    @Column(name = "departement")
    private String departement;

    @Column(name = "montant")
    private Double montant;

    @Column(name = "mt_sst")
    private Double mtSst;

    @Column(name = "valeur_metrique")
    private String valeurMetrique;

    @Column(name = "statut_contestation")
    @Builder.Default
    private String statutContestation = "NON_CONTESTE";

    @Column(name = "motif_contestation", length = 1000)
    private String motifContestation;

    @Column(name = "date_contestation")
    private LocalDateTime dateContestation;

    @Column(name = "reponse_admin", length = 1000)
    private String reponseAdmin;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/CqLigneDetail.java
```java
@Entity
@Table(name = "cq_ligne_details")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CqLigneDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer mois;

    @Column(nullable = false)
    private Integer annee;

    @Column(nullable = false)
    private String indicateur;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partenaire_id", nullable = false)
    private Partenaire partenaire;

    private String kyn;
    private String reference;

    private String champ1;
    private String champ2;
    private String champ3;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/CqPartenaireKpi.java
```java
@Entity
@Table(name = "cq_partenaire_kpis")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CqPartenaireKpi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partenaire_id", nullable = false)
    private Partenaire partenaire;

    @Column(nullable = false)
    private Integer mois;

    @Column(nullable = false)
    private Integer annee;

    @Column(nullable = false)
    private String indicateur;

    @Column(nullable = false)
    private String zone;

    private long num;
    private long denum;
    private double resultat;
    private double bonus;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Dossier.java
```java
@Entity
@Table(name = "dossiers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Dossier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_id", nullable = false, unique = true)
    private String referenceID;

    @Column(name = "date_intervention", nullable = false)
    private LocalDateTime dateIntervention;

    @Column(name = "type_prestation")
    private String typePrestation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technicien_id", nullable = false)
    private Technicien technicien;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Erreur.java
```java
@Entity
@Table(name = "erreurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Erreur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "date_detection", nullable = false)
    private LocalDateTime dateDetection;

    @Column(name = "preuve_url")
    private String preuveUrl;

    @Column(name = "impact_estime")
    private Double impactEstime;

    @Column(name = "echeance_contestation")
    private LocalDateTime echeanceContestation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutErreur statut;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dossier_id", nullable = false)
    private Dossier dossier;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "regle_qualite_id", nullable = false)
    private RegleQualite regleQualite;

    @OneToOne(mappedBy = "erreur", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Contestation contestation;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/ImportBatch.java
```java
@Entity
@Table(name = "import_batches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImportBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nom_fichier_excel", nullable = false)
    private String nomFichierExcel;

    @Column(name = "date_import", nullable = false)
    private LocalDateTime dateImport;

    @Column(name = "lignes_traitees", nullable = false)
    private Integer lignesTraitees;

    @Column(name = "lignes_rejetees", nullable = false)
    private Integer lignesRejetees;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "importe_par_id")
    private Utilisateur importePar;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Partenaire.java
```java
@Entity
@Table(name = "partenaires")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Partenaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nom_entreprise", nullable = false)
    private String nomEntreprise;

    @Column(name = "reference_contrat", nullable = false, unique = true)
    private String referenceContrat;

    @OneToMany(mappedBy = "partenaire", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Utilisateur> utilisateurs;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Penalite.java
```java
@Entity
@Table(name = "penalites")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Penalite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "periode_mois", nullable = false)
    private String periodeMois;

    @Column(name = "montant_total", nullable = false)
    private Double montantTotal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutPenalite statut;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resultat_cq_id", nullable = false)
    private ResultatCQ resultatCQ;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/RegleQualite.java
```java
@Entity
@Table(name = "regles_qualite")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegleQualite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code_regle", nullable = false, unique = true)
    private String codeRegle;

    @Column(nullable = false)
    private String description;

    @Column(name = "categorie")
    private String categorie;

    @Column(name = "penalite_unitaire", nullable = false)
    private Double penaliteUnitaire;

    @Column(name = "poid_indicateur")
    private Double poidIndicateur;

    @Column(name = "objectif_seuil")
    private Double objectifSeuil;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/ResultatCQ.java
```java
@Entity
@Table(name = "resultats_cq")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResultatCQ {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "periode_mois", nullable = false)
    private String periodeMois;

    @Column(name = "score_actuel", nullable = false)
    private Double scoreActuel;

    @Column(name = "objectif_global", nullable = false)
    private Double objectifGlobal;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partenaire_id", nullable = false)
    private Partenaire partenaire;

    @OneToOne(mappedBy = "resultatCQ", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Penalite penalite;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Role.java
```java
public enum Role {
    ADMIN,
    PARTENAIRE,
    PILOTE,
    AGENT_KYNTUS
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/StatutErreur.java
```java
public enum StatutErreur {
    NOUVEAU,
    A_ANALYSER,
    CONTESTE,
    CONFIRME,
    ANNULE,
    CLOTURE
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/StatutPenalite.java
```java
public enum StatutPenalite {
    ESTIMEE,
    EN_REVUE,
    CONFIRMEE,
    FACTUREE,
    REGULARISEE
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Technicien.java
```java
@Entity
@Table(name = "techniciens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Technicien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String matricule;

    @Column(name = "nom_complet", nullable = false)
    private String nomComplet;

    private String agence;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partenaire_id", nullable = false)
    private Partenaire partenaire;
}
```

### kqualite/src/main/java/com/kyntus/kqualite/domain/Utilisateur.java
```java
@Entity
@Table(name = "utilisateurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Utilisateur implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "mot_de_passe", nullable = false)
    private String motDePasse;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false)
    @Builder.Default
    private Boolean actif = true;

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private Boolean mustChangePassword = true;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "partenaire_id")
    private Partenaire partenaire;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "utilisateur_permissions", joinColumns = @JoinColumn(name = "utilisateur_id"))
    @Column(name = "permission")
    @Builder.Default
    private List<String> permissions = new ArrayList<>();

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_" + role.name()));
        for (String permission : permissions) {
            authorities.add(new SimpleGrantedAuthority(permission));
        }
        return authorities;
    }

    @Override
    public String getPassword() { return motDePasse; }
    @Override
    public String getUsername() { return email; }
    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled() { return actif; }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/exception/GlobalExceptionHandler.java · signatures only
```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationExceptions(MethodArgumentNotValidException ex) { … }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handleRuntimeExceptions(RuntimeException ex) { … }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleAllExceptions(Exception ex) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/security/JwtService.java · signatures only
```java
@Service
public class JwtService {

    private static final String SECRET_KEY = "***";

    public String extractUsername(String token) { … }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) { … }

    public String generateToken(Utilisateur userDetails) { … }

    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) { … }

    public boolean isTokenValid(String token, UserDetails userDetails) { … }

    private boolean isTokenExpired(String token) { … }

    private Date extractExpiration(String token) { … }

    private Claims extractAllClaims(String token) { … }

    private Key getSignInKey() { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/ArticleService.java · signatures only
```java
@Service
@RequiredArgsConstructor
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final ArticleViewRepository articleViewRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final JwtService jwtService;

    private final Path fileStorageLocation = Paths.get("uploads/preuves").toAbsolutePath().normalize();

    @Transactional
    public void createArticle(String titre, String contenu, MultipartFile[] files) { … }

    @Transactional(readOnly = true)
    public List<ArticleDTO> getAllArticles() { … }

    @Transactional(readOnly = true)
    public ArticleDTO getArticleById(Long id) { … }

    @Transactional
    public void recordView(Long articleId, String token) { … }

    @Transactional(readOnly = true)
    public List<ArticleViewDTO> getArticleViews(Long articleId) { … }

    @Transactional
    public void deleteArticle(Long id) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/ContestationService.java · signatures only
```java
@Service
@RequiredArgsConstructor
public class ContestationService {

    private final ContestationRepository contestationRepository;
    private final ErreurRepository erreurRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ResultatCQRepository resultatCQRepository;
    private final CqDataRepository cqDataRepository;

    private final Path fileStorageLocation = Paths.get("uploads/preuves").toAbsolutePath().normalize();

    @Transactional
    public void deposerContestation(Long utilisateurId, Long erreurId, String motif, String commentaire, MultipartFile file) { … }

    @Transactional(readOnly = true)
    public List<ContestationResponseDTO> getAllContestations() { … }

    @Transactional(readOnly = true)
    public long countContestationsByMonthAndYear(int month, int year) { … }

    @Transactional
    public void traiterContestation(String type, Long id, TraitementRequestDTO request, Long adminId) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/ContratQualityGatewayService.java · signatures only
```java
@Service
public class ContratQualityGatewayService {

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;

    public ContratQualityGatewayService(
            @Value("${cq.partenaire.api-url:http://10.10.10.25:6355/api/v1/integration}") String baseUrl,
            @Value("${cq.partenaire.api-key:}") String apiKey) { … }

    public JsonNode periods() { … }

    public JsonNode catalog() { … }

    public JsonNode scorecards(String period, String partenaire) { … }

    public JsonNode technicians(String period, String partenaire) { … }

    public ExportPayload export(String period, String partenaire) { … }

    private JsonNode getJson(String uri) { … }

    private HttpHeaders headers(MediaType accept) { … }

    private static ResponseStatusException translate(HttpStatusCodeException e) { … }

    private static ResponseStatusException unreachable() { … }

    private static String filenameFrom(String disposition, String period) { … }

    public record ExportPayload(String filename, byte[] bytes) {}
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/DashboardService.java · signatures only
```java
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ErreurRepository erreurRepository;
    private final ResultatCQRepository resultatCQRepository;

    @Transactional(readOnly = true)
    public DashboardPartenaireDTO getDashboardData(Long partenaireId, String periodeMois) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/ErreurService.java · signatures only
```java
@Service
@RequiredArgsConstructor
public class ErreurService {

    private final ErreurRepository erreurRepository;

    @Transactional(readOnly = true)
    public List<ErreurResponseDTO> getErreursByPartenaire(Long partenaireId, int month, int year) { … }

    @Transactional(readOnly = true)
    public List<ErreurResponseDTO> getAllErreursAdmin(Long partenaireId, int month, int year) { … }

    @Transactional(readOnly = true)
    public ErreurResponseDTO getErreurById(Long id) { … }

    @Transactional
    public void validerErreurParPartenaire(Long id) { … }

    private ErreurResponseDTO mapToDTO(Erreur erreur) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/KpiIntegrationService.java · signatures only
```java
@Slf4j
@Service
@RequiredArgsConstructor
public class KpiIntegrationService {

    private final String CONTRAT_QUALITY_API_URL = "http://10.10.10.25:7623/api/v1/export/kpi";

    public List<KpiArchiveDTO> fetchKpiGlobal(int month, int year) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/PartnerSyncService.java · signatures only
```java
@Slf4j
@Service
@RequiredArgsConstructor
public class PartnerSyncService {

    private final PartenaireRepository partenaireRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final TechnicienRepository technicienRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String EXTERNAL_API_URL = "https://kyntus.fr/loadListeTICCQ.php";

    @Transactional
    public void syncPartnersFromExternalApi() { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/PenaliteInterventionGatewayService.java · signatures only
```java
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
            @Value("${penalites.api-url:http://10.10.10.25:2863/api/penalites/interventions}") String endpoint) { … }

    public List<PenaltyLine> allLines() { … }

    private List<PenaltyLine> fetchAll() { … }

    private static String text(JsonNode node, String field) { … }

    public static String normalize(String value) { … }

    public record PenaltyLine(String entreprise, String mois, String feuille, String idIntervention, String kyn, double montant) {}
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/PurgeService.java · signatures only
```java
@Slf4j
@Service
@RequiredArgsConstructor
public class PurgeService {

    private final ErreurRepository erreurRepository;
    private final CqDataRepository cqDataRepository;
    private final CqPartenaireKpiRepository cqPartenaireKpiRepository;
    private final CqLigneDetailRepository cqLigneDetailRepository;

    @Transactional
    public void purgeData(String target, int month, int year) { … }
}
```

### kqualite/src/main/java/com/kyntus/kqualite/service/UtilisateurService.java · signatures only
```java
@Service
@RequiredArgsConstructor
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PartenaireRepository partenaireRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UtilisateurDTO> getAllUsers() { … }

    @Transactional(readOnly = true)
    public List<PartenaireDTO> getAllPartenaires() { … }

    @Transactional
    public void createUser(UtilisateurDTO dto) { … }

    @Transactional
    public void updateUser(Long id, UtilisateurDTO dto) { … }

    @Transactional
    public void deleteUser(Long id) { … }

    private UtilisateurDTO mapToDTO(Utilisateur user) { … }
}
```
## Not included
- omitted (budget): 287 files — see `[omitted]` in Structure
