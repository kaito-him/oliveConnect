# OliveConnect — project contract (read before EVERY task)

## Stack (locked)
- Backend: Java 17+, Spring Boot 3.5.x, Maven, spring-boot-starter-web, spring-boot-starter-validation, JAXB (jakarta.xml.bind-api + org.glassfish.jaxb:jaxb-runtime), BaseX 13.1 embedded (org.basex:basex). NO Lombok, NO JPA, NO Spring Security, NO Jackson-XML.
- Frontend: React 18, Vite, JavaScript (JSX), react-router-dom 6. Leaflet only for map features. NO UI kit, NO chart library, NO axios, NO TypeScript.
- Transport: XML only (application/xml). Base URL /api (server.servlet.context-path=/api, so controllers are mapped WITHOUT /api). Frontend always sends Accept: application/xml. Auth header: Authorization: Bearer <token>.
- All user-facing text is French. Code identifiers follow the domain names below.

## Theme (locked)
--c-primary #7B9268, --c-secondary #9CB687, --c-accent #F2F098, --c-bg #FBF9CA, --c-ink #1F2A18, --c-surface #FFFFFF, --c-border #D9DFC8.
Text placed on primary/secondary/accent MUST be --c-ink (never white: contrast). Page background = bg; cards = surface + 1px border. Accent = highlights/badges/focus ring. Semantic colours (danger #B3402F, warning = accent, success = primary) only for status.

## Roles
AGRICULTEUR, RESPONSABLE_COLLECTE, CHEF_EQUIPE, RESPONSABLE_LOGISTIQUE, RESPONSABLE_PRESSOIR, ADMINISTRATEUR. Visiteur = no token.

## Data dictionary (element = lowerCamel entity name; * = server-managed: optional in XSD, always overwritten by the service)
- Utilisateur (utilisateurs): id*, nom, prenom, email, telephone, commune?, role, statut*[EN_ATTENTE|ACTIF|DESACTIVE|REFUSE], motDePasseHash* (never sent to clients: use UtilisateurView), dateCreation*
- Session (sessions): id (=token), utilisateurId, expiresAt
- Variete (varietes): id, nom, description?, actif
- Verger (vergers): id*, agriculteurId*, nom, parcelle, varieteId, superficieHa, nombreArbres?, latitude, longitude, statut*[A_RECOLTER|EN_COURS|RECOLTE], maturite*[VERTE|EN_MATURATION|OPTIMALE|AVANCEE]
- Recolte (recoltes): id*, vergerId, agriculteurId*, type[PLANIFIEE|URGENTE], dateSouhaitee? (required if PLANIFIEE), motif? [MATURITE_AVANCEE|PLUIE_ANNONCEE|AUTRE] (required if URGENTE), quantiteEstimeeKg, remarques?, statut*[DECLAREE|COMPLEMENT_DEMANDE|VALIDEE|REFUSEE|PLANIFIEE|EN_COURS|RECOLTEE|ANNULEE], motifRefus?, messageComplement?, motifAnnulation?, dateDeclaration*, dateAnnulation?, tourneeId?, alerteId?
- TypeAlerte (typesAlerte): id, code[MATURITE_OPTIMALE|PLUIE|RAVAGEURS|AUTRE + admin-added], libelle, actif
- Alerte (alertes): id*, vergerId, agriculteurId*, typeCode, description, latitude, longitude, statut*[NOUVELLE|EN_COURS_DE_TRAITEMENT|TRAITEE|REJETEE], dateSignalement*, responsableId?, commentaireTraitement?, motifRejet?, recolteId?
- OuvrierSaisonnier (ouvriers): id, nom, telephone, disponible
- Tracteur (tracteurs): id, immatriculation, etat[BON|EN_MAINTENANCE|HORS_SERVICE], disponible
- Benne (bennes): id, code, capaciteKg, etat[BON|EN_MAINTENANCE|HORS_SERVICE], disponible
- Materiel (materiels): id, type[FILET|VIBRATEUR|AUTRE], libelle, quantite, seuilAlerte, etat[BON|EN_MAINTENANCE|HORS_SERVICE]
- Approvisionnement (approvisionnements): id, materielId, quantite, date, fournisseur?, remarque?
- Pressoir (pressoirs): id, nom, latitude, longitude, capaciteParDefautKg (per day), capacites[capacite(date,kg)] = per-day overrides
- Tournee (tournees): id*, date, creneau[MATIN|APRES_MIDI|JOURNEE], statut*[PLANIFIEE|EN_COURS|TERMINEE|CLOTUREE|ANNULEE], chefEquipeId, pressoirId, ouvrierIds[ouvrierId], tracteurIds[tracteurId], benneIds[benneId], etapes[etape(ordre, vergerId, recolteId, statut[A_RECOLTER|EN_COURS|RECOLTE], quantiteKg)], volumeEstimeKg*, quantiteRecolteeKg*, avancementPct*, remarque?, dateCreation*, creeParId*
- Reservation (reservations): id, ressourceType[OUVRIER|TRACTEUR|BENNE|CHEF], ressourceId, tourneeId, date, creneau
- Reception (receptions): id, tourneeId, benneId, pressoirId, poidsKg, qualite[EXTRA|BONNE|MOYENNE|DEFECTUEUSE], remarques?, dateReception*, receptionnaireId*
- Notification (notifications): id, destinataireId, message, priorite[NORMALE|HAUTE], dateEnvoi, lue, canal[APP|EMAIL|SMS]
- Historique (historiques): id, objetType[RECOLTE|ALERTE|TOURNEE], objetId, statut, commentaire?, date, acteurId
- MeteoReleve (meteoReleves): id, zone?, date, pluieMm, temperatureC, risque[AUCUN|PLUIE|VENT|GEL]
- ImportLog (importLogs): id, source[REFERENTIELS|DYNAMIQUES], origine[MANUEL|PLANIFIE], fichier?, date, statut[SUCCES|ECHEC], crees, misAJour, rejetes, erreurs[erreur(ligne, element, message)]
- Parametres (parametres, singleton id "main"): notificationEmailActive, notificationSmsActive, coopLatitude, coopLongitude, seuilStockDefaut, maxEssaisConnexion, dureeSessionHeures

## Backend conventions (MVC)
- Root package com.oliveconnect. Packages: config, common, xml, model, view, controller, service, repository.
- model = JAXB entity: @XmlRootElement(name="<lowerCamel>") @XmlAccessorType(FIELD) @Collection(name="<plural>", xsd="<file>.xsd"); public no-arg constructor; private fields + plain getters/setters; `@XmlAttribute String id`; field types limited to String, int, long, double, boolean, enum (@XmlEnum), nested JAXB classes, List via @XmlElementWrapper+@XmlElement. DATES ARE STRINGS in ISO-8601 (xs:date "2026-11-20", xs:dateTime "2026-11-20T09:30:00" — always with seconds); build them ONLY with common/Dates.
- view = XML response documents: list wrappers `<Entity>List` (@XmlRootElement(name="<plural>") with @XmlElement(name="<entity>") List) and enriched read models named `<Entity>View`. Never expose motDePasseHash.
- controller = @RestController, every mapping has produces = application/xml; request bodies are `@RequestBody String xml` (consumes application/xml) parsed with XmlMapper.parseAndValidate(xml, Class, "<file>.xsd"). Authorization with @RequireRole({...}) (method or class) or @Public. Current user: AuthContext.current().
- service = business rules; throws ApiException(HttpStatus, CODE, French message, List<String> details).
- repository extends XmlRepository<T> (findAll, findById, save, deleteById); extra finders use Java streams.
- Errors: <error><code/><message/><details><detail/></details></error> with HTTP 400/401/403/404/409/422/429/500. 422 = XSD or business validation, 409 = conflict.
- XSD (src/main/resources/xsd): NO targetNamespace; `xs:all` for entity fields (order-free, avoids JAXB ordering bugs); lists = wrapper element + xs:sequence; enumerations for enums; xs:date / xs:dateTime / xs:decimal / xs:int / xs:boolean; server-managed fields minOccurs=0. XmlStore.save validates every entity against its XSD automatically.
- Every status change MUST call HistoriqueService.record(objetType, objetId, statut, commentaire). Every notification MUST go through NotificationService.
- Multi-entity writes MUST use XmlStore.atomically(...). 
- Tests: MockMvc test per feature extending AbstractApiTest (happy path + at least one validation/permission failure).

## Frontend conventions (MVC)
- frontend/src: models/ (entity classes with static fromXml(el), toXml(), static listFromXml(rootEl)), views/{layouts,components/ui,components/<feature>,pages}, controllers/ (hooks/providers holding state + actions; the ONLY layer that calls services), services/ (xml.js, httpClient.js, tokenStore.js, <feature>Service.js), routes/ (routeRegistry.js, AppRoutes.jsx), utils/, styles/.
- Views never call services or http directly; models never call http; services never touch React.
- routeRegistry entry: { path, label, access:'public'|'auth'|'roles', roles:[...], layout:'public'|'app'|'auto', menu:{group,order}|null, loader:()=>import('../views/pages/XPage.jsx') }. Each feature prompt appends its entries; nothing else edits the registry.
- Mobile-first, responsive, min touch target 44px, labelled inputs, visible focus ring, aria-live for errors/toasts. Dates shown with fr-FR format.

## Global rules for every task
1. SCOPE: only create/edit files listed in the task. Allowed everywhere: append entries to frontend/src/routes/routeRegistry.js.
2. DEPENDENCIES: add none unless the task names them.
3. Only make changes directly requested. Do not add extra files, abstractions or features.
4. Server-managed fields are ignored from clients and overwritten by services.
5. DONE WHEN (always): `cd backend && mvn -q test` passes; `cd frontend && npm run build` passes (once /frontend exists); the page works in a browser with the demo accounts.
6. STOP AND ASK before: deleting a file you did not create in this task, breaking an existing XSD, adding a dependency, changing a contract in this file.
7. FINISH with ≤10 lines: ✅ files created/edited, then manual test steps.
