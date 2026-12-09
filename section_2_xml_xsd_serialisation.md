# Section 2 : Exigences XML, XSD et sérialisation

## 2.1 Conception et structuration des données XML

### 2.1.1 Architecture de persistance XML

OliveConnect utilise **BaseX 13.1**, une base de données XML native, comme couche de persistance principale. Contrairement aux approches relationnelles traditionnelles, l'architecture repose sur :

- **Stockage natif XML** : chaque entité métier est sérialisée en XML et stockée dans des collections dédiées
- **Validation systématique** : chaque document XML est validé contre un schéma XSD avant persistence
- **Accès via XQuery** : les requêtes sont exécutées en XQuery sur la base BaseX embarquée

L'application compte **25 schémas XSD** définissant les structures de données pour toutes les entités métier.

### 2.1.2 Entités métier et représentation XML

Le système est organisé autour de 24 entités métier principales, réparties en trois catégories :

#### Données référentielles (gérées par l'administrateur)

| Entité | Élément racine XML | Clé métier | Cardinalité | Attributs principaux |
|--------|-------------------|------------|-------------|---------------------|
| **Variété** | `<variete>` | `nom` (unique) | 0..* | `nom`, `description`, `actif` |
| **Verger** | `<verger>` | `agriculteurId + nom` | 0..* | `nom`, `parcelle`, `varieteId`, `superficieHa`, `latitude`, `longitude`, `statut`, `maturite` |
| **Pressoir** | `<pressoir>` | `nom` (unique) | 1..* | `nom`, `latitude`, `longitude`, `capaciteParDefautKg`, `capacites[]` |
| **OuvrierSaisonnier** | `<ouvrierSaisonnier>` | `nom + telephone` | 0..* | `nom`, `telephone`, `disponible` |
| **Tracteur** | `<tracteur>` | `immatriculation` | 0..* | `immatriculation`, `etat`, `disponible` |
| **Benne** | `<benne>` | `code` (unique) | 0..* | `code`, `capaciteKg`, `etat`, `disponible` |

#### Données transactionnelles (créées par les workflows métier)

| Entité | Élément racine XML | Références | Cardinalité | Contraintes XSD |
|--------|-------------------|-----------|-------------|-----------------|
| **Utilisateur** | `<utilisateur>` | — | 1..* | `email` unique, `role` énuméré (6 valeurs) |
| **Recolte** | `<recolte>` | `vergerId`, `agriculteurId`, `alerteId?`, `tourneeId?` | 0..* | `type` ∈ {PLANIFIEE, URGENTE}, `statut` ∈ {DECLAREE, VALIDEE, REFUSEE, ...} |
| **Alerte** | `<alerte>` | `vergerId`, `agriculteurId`, `typeCode`, `recolteId?` | 0..* | `statut` ∈ {NOUVELLE, EN_COURS_DE_TRAITEMENT, TRAITEE, REJETEE} |
| **Tournee** | `<tournee>` | `pressoirId`, `chefEquipeId?`, `ouvrierIds[]`, `tracteurIds[]`, `benneIds[]`, `etapes[]` | 0..* | `creneau` ∈ {MATIN, APRES_MIDI, JOURNEE}, `statut` ∈ {PLANIFIEE, EN_COURS, TERMINEE, CLOTUREE, ANNULEE} |
| **Notification** | `<notification>` | `destinataireId` | 0..* | `priorite` ∈ {NORMALE, HAUTE}, `canal` ∈ {APP, EMAIL, SMS} |
| **MeteoReleve** | `<meteoReleve>` | — | 0..* | `date + zone` (clé), `pluieMm` ∈ [0, 2000], `temperatureC` ∈ [-90, 70], `risque` énuméré |
| **Historique** | `<historique>` | `objetId`, `acteurId` | 0..* | Journal d'audit des transitions de statut |

#### Sous-entités imbriquées

- **Tournee.Etape** : `<etape>` contient `vergerId`, `recolteId`, `statut`, `quantiteKg`, `ordre`
- **Pressoir.Capacite** : `<capacite>` contient `date`, `kg` (surcharge ponctuelle de la capacité par défaut)

### 2.1.3 Contraintes et types XSD

Les schémas XSD définissent des contraintes strictes pour garantir l'intégrité des données :

**Contraintes de types simples :**
```xml
<!-- Exemple: verger.xsd -->
<xs:element name="superficieHa" type="xs:decimal"/>
<xs:element name="nombreArbres" type="xs:int" minOccurs="0"/>
<xs:element name="statut">
  <xs:simpleType>
    <xs:restriction base="xs:string">
      <xs:enumeration value="A_RECOLTER"/>
      <xs:enumeration value="EN_COURS"/>
      <xs:enumeration value="RECOLTE"/>
    </xs:restriction>
  </xs:simpleType>
</xs:element>
```

**Contraintes de longueur et de format :**
```xml
<!-- Exemple: ouvrier.xsd -->
<xs:element name="nom">
  <xs:simpleType>
    <xs:restriction base="xs:string">
      <xs:minLength value="1"/>
      <xs:maxLength value="100"/>
    </xs:restriction>
  </xs:simpleType>
</xs:element>
<xs:element name="telephone">
  <xs:simpleType>
    <xs:restriction base="xs:string">
      <xs:pattern value="[0-9+ ]{8,15}"/>
    </xs:restriction>
  </xs:simpleType>
</xs:element>
```

**Contraintes de valeurs numériques :**
```xml
<!-- Exemple: benne.xsd -->
<xs:element name="capaciteKg">
  <xs:simpleType>
    <xs:restriction base="xs:int">
      <xs:minInclusive value="100"/>
      <xs:maxInclusive value="5000"/>
    </xs:restriction>
  </xs:simpleType>
</xs:element>
```

**Cardinalités :**
- `minOccurs="0"` : élément optionnel (par défaut `minOccurs="1"`)
- `maxOccurs="unbounded"` : collection illimitée (ex. `etapes`, `capacites`, `ouvrierIds`)
- `use="optional"` : attribut XML optionnel (l'attribut `id` est toujours optionnel car auto-généré)

---

## 2.2 Cohérence entre UML et XML

### 2.2.1 Correspondance classes Java / structures XML

L'application utilise **JAXB (Jakarta XML Binding)** pour mapper automatiquement les classes Java vers XML. Chaque entité métier est annotée pour définir sa représentation XML :

```java
@XmlRootElement(name = "recolte")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "recoltes", xsd = "recolte.xsd")
public class Recolte {
    @XmlAttribute
    private String id;
    
    private String vergerId;
    private String type;
    private double quantiteEstimeeKg;
    private String statut;
    // ... autres champs
}
```

**Annotations JAXB utilisées :**
- `@XmlRootElement` : définit l'élément racine XML
- `@XmlAccessorType(XmlAccessType.FIELD)` : tous les champs sont sérialisés
- `@XmlAttribute` : mappe un champ Java vers un attribut XML (`id`)
- `@XmlElement` : mappe un champ vers un sous-élément XML (par défaut)
- `@XmlElementWrapper` : crée un élément conteneur pour les listes
- `@Collection` : annotation personnalisée liant l'entité à sa collection BaseX et son XSD

### 2.2.2 Table de correspondance UML-XML-XSD

| Concept UML | Représentation Java | Représentation XML | Contrainte XSD |
|-------------|---------------------|-------------------|----------------|
| **Classe** | `public class Verger` | `<verger>` (élément racine) | `<xs:element name="verger">` |
| **Attribut simple** | `private String nom;` | `<nom>Verger Sfax Nord</nom>` | `<xs:element name="nom" type="xs:string"/>` |
| **Attribut numérique** | `private double superficieHa;` | `<superficieHa>12.5</superficieHa>` | `<xs:element name="superficieHa" type="xs:decimal"/>` |
| **Énumération** | `private String statut;` | `<statut>A_RECOLTER</statut>` | `<xs:restriction base="xs:string">` + énumérations |
| **Identifiant** | `@XmlAttribute String id;` | `<verger id="vrg_123">` | `<xs:attribute name="id" type="xs:string" use="optional"/>` |
| **Association 1-1** | `private String agriculteurId;` | `<agriculteurId>usr_456</agriculteurId>` | `<xs:element name="agriculteurId" type="xs:string"/>` |
| **Association 1-N** | `private List<String> ouvrierIds;` | `<ouvrierIds><ouvrierId>...</ouvrierId>...</ouvrierIds>` | `<xs:element name="ouvrierId" maxOccurs="unbounded"/>` |
| **Composition** | `private List<Etape> etapes;` | `<etapes><etape>...</etape>...</etapes>` | `<xs:element name="etape">` avec sous-structure |
| **Héritage** | Non utilisé | — | — |
| **Multiplicité 0..1** | `minOccurs="0"` en Java | Élément optionnel | `<xs:element ... minOccurs="0"/>` |
| **Multiplicité 0..*** | `List<T>` en Java | Éléments répétés | `<xs:element ... maxOccurs="unbounded"/>` |

### 2.2.3 Particularités de la correspondance

**1. Pas d'héritage XML :** contrairement à UML, les schémas XSD du projet n'utilisent pas l'extension ou la restriction de types complexes. Chaque entité est définie de manière indépendante.

**2. Références par identifiants :** les associations UML entre classes sont représentées par des références d'identifiants (clés étrangères) :
```xml
<recolte id="rec_001">
  <vergerId>vrg_123</vergerId>
  <agriculteurId>usr_456</agriculteurId>
  <tourneeId>trn_789</tourneeId>
</recolte>
```

**3. Champs gérés par le serveur :** certains attributs marqués `minOccurs="0"` en XSD sont obligatoires en base de données mais calculés ou remplis automatiquement par les services Java (`dateCreation`, `statut`, `agriculteurId`).

**4. Clés métier vs identifiants techniques :**
- Les entités stockées en base utilisent des **identifiants UUID** (`id` auto-généré)
- Les documents d'import/export utilisent des **clés métier** (ex. `agriculteurEmail`, `vergerNom`, `pressoirNom`)

---

## 2.3 Validation des données

### 2.3.1 Architecture de validation

La validation des documents XML s'effectue en deux phases :

1. **Validation XSD systématique** : tous les documents sont validés contre leur schéma XSD avant toute opération de persistence
2. **Validation des contraintes d'intégrité référentielle** : après parsing XML, le service Java vérifie que les identifiants référencés existent

**Composant : XsdValidator.java**
```java
@Component
public class XsdValidator {
    private final ConcurrentHashMap<String, Schema> schemaCache = new ConcurrentHashMap<>();

    public void validate(String xml, String xsdName) {
        Schema schema = schemaCache.computeIfAbsent(xsdName, this::loadSchema);
        List<String> errors = new ArrayList<>();
        try {
            Validator validator = schema.newValidator();
            validator.setErrorHandler(new org.xml.sax.ErrorHandler() {
                @Override
                public void error(SAXParseException e) {
                    errors.add("ligne " + e.getLineNumber() + ", col " + 
                              e.getColumnNumber() + " : " + e.getMessage());
                }
                @Override
                public void fatalError(SAXParseException e) {
                    errors.add(formatError(e));
                }
            });
            validator.validate(new StreamSource(new StringReader(xml)));
        } catch (Exception e) {
            if (errors.isEmpty()) errors.add(e.getMessage());
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, 
                "VALIDATION_ERROR", "Validation XSD échouée", errors);
        }
    }
}
```

**Caractéristiques :**
- **Mise en cache des schémas XSD** : évite de recharger les schémas à chaque validation
- **Collecte exhaustive des erreurs** : toutes les erreurs de validation sont retournées (pas seulement la première)
- **Localisation des erreurs** : chaque erreur indique le numéro de ligne et de colonne dans le document XML
- **Sécurité XXE** : désactivation du parsing de DOCTYPE pour prévenir les attaques XML External Entity

### 2.3.2 Gestion des erreurs de validation

**Erreurs XSD typiques détectées :**

| Type d'erreur | Exemple | Message XSD | Traitement |
|---------------|---------|-------------|------------|
| **Attribut obligatoire manquant** | `<variete description="..."/>` | `cvc-complex-type.4` | Rejet du document |
| **Valeur hors limites** | `<benne capaciteKg="6000"/>` | `cvc-minInclusive/maxInclusive` | Rejet du document |
| **Énumération invalide** | `<tournee creneau="SOIR"/>` | `cvc-enumeration-valid` | Rejet du document |
| **Type incompatible** | `<superficieHa>abc</superficieHa>` | `cvc-datatype-valid` | Rejet du document |
| **Pattern non respecté** | `<telephone>abc123</telephone>` | `cvc-pattern-valid` | Rejet du document |
| **Cardinalité violée** | `<tournee>` sans `<pressoirId>` | `cvc-complex-type.2.4` | Rejet du document |

**Exemple de réponse HTTP en cas d'échec de validation :**
```json
{
  "code": "VALIDATION_ERROR",
  "message": "Validation XSD échouée",
  "details": [
    "ligne 12, col 25 : Attribut obligatoire manquant (cvc-complex-type.4)",
    "ligne 18, col 42 : Valeur invalide (cvc-minInclusive)"
  ]
}
```
**Statut HTTP retourné :** `422 Unprocessable Entity`

### 2.3.3 Validation d'intégrité référentielle

Après la validation XSD, les services Java effectuent des contrôles d'intégrité référentielle. Par exemple, lors de la création d'une récolte :

```java
// RecolteService.java
Verger verger = vergerRepository.findById(recolte.getVergerId())
    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, 
        "VERGER_INTROUVABLE", "Le verger spécifié n'existe pas"));

if (!verger.getAgriculteurId().equals(authContext.getId())) {
    throw new ApiException(HttpStatus.FORBIDDEN, "ACCES_REFUSE",
        "Vous ne pouvez déclarer une récolte que sur vos propres vergers");
}
```

**Contraintes vérifiées :**
- Existence des entités référencées (`vergerId`, `pressoirId`, etc.)
- Droits d'accès (un agriculteur ne peut déclarer de récolte que sur ses propres vergers)
- Contraintes métier (un verger ne peut avoir qu'une seule récolte active à la fois)
- Disponibilité des ressources (ouvriers, tracteurs, bennes) lors de la planification d'une tournée

---

## 2.4 Sérialisation et désérialisation XML

### 2.4.1 Mécanismes techniques

**Composant : XmlMapper.java**

Le composant `XmlMapper` centralise toutes les opérations de sérialisation/désérialisation via JAXB :

```java
@Component
public class XmlMapper {
    private final ConcurrentHashMap<Class<?>, JAXBContext> contextCache = new ConcurrentHashMap<>();

    public String toXml(Object obj) {
        try {
            JAXBContext ctx = getContext(obj.getClass());
            Marshaller marshaller = ctx.createMarshaller();
            marshaller.setProperty(Marshaller.JAXB_FORMATTED_OUTPUT, false);
            StringWriter sw = new StringWriter();
            marshaller.marshal(obj, sw);
            return sw.toString();
        } catch (JAXBException e) {
            throw new RuntimeException("Erreur de sérialisation XML", e);
        }
    }

    public <T> T fromXml(String xml, Class<T> clazz) {
        try {
            JAXBContext ctx = getContext(clazz);
            Unmarshaller unmarshaller = ctx.createUnmarshaller();
            SAXSource source = createSecureSaxSource(xml);
            return (T) unmarshaller.unmarshal(source);
        } catch (JAXBException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_XML",
                "Impossible de désérialiser le XML : " + e.getMessage());
        }
    }

    public <T> T parseAndValidate(String xml, Class<T> clazz, String xsdName) {
        xsdValidator.validate(xml, xsdName); // Validation XSD
        return fromXml(xml, clazz);           // Unmarshalling JAXB
    }
}
```

**Optimisations :**
- **Mise en cache des JAXBContext** : création coûteuse, réutilisation pour chaque classe
- **Parsing sécurisé** : désactivation des entités externes (XXE prevention)
- **Validation avant unmarshalling** : rejet immédiat des documents non conformes

### 2.4.2 Couche d'abstraction de persistance XML

**Composant : XmlStore.java**

`XmlStore` fournit une API CRUD générique s'appuyant sur BaseX et les annotations `@Collection` :

```java
@Component
public class XmlStore {
    private final Context context; // BaseX embedded context
    private final XmlMapper xmlMapper;
    private final XsdValidator xsdValidator;

    public <T> List<T> findAll(Class<T> clazz) {
        Collection ann = getCollection(clazz);
        String query = "for $item in db:get('" + DB + "', '" + ann.name() + ".xml')/*/* " +
                      "return serialize($item)";
        String raw = new XQuery(query).execute(context);
        List<T> result = new ArrayList<>();
        for (String part : splitSerializedItems(raw)) {
            result.add(xmlMapper.fromXml(part.trim(), clazz));
        }
        return result;
    }

    public <T> T save(T entity) {
        Collection ann = getCollection(entity.getClass());
        String id = getId(entity);
        if (id == null || id.isBlank()) {
            setId(entity, Ids.newId()); // Auto-génération UUID
        }
        String xml = xmlMapper.toXml(entity);
        xsdValidator.validate(xml, ann.xsd()); // Validation systématique
        executeSave(ann.name(), getId(entity), xml);
        return entity;
    }
}
```

**Caractéristiques :**
- **Abstraction BaseX** : les repositories utilisent `XmlStore` sans connaître XQuery
- **Validation automatique** : tout document persisté est validé contre son XSD
- **Transactions atomiques** : méthode `atomically()` pour des opérations batch cohérentes
- **Gestion automatique des identifiants** : génération UUID si l'identifiant est absent

### 2.4.3 Scénarios métier utilisant la sérialisation XML

#### Scénario 1 : Déclaration de récolte (endpoint REST → BaseX)

**Flux :**
1. L'agriculteur soumet un document XML via `POST /recoltes`
2. Le contrôleur désérialise le XML en objet Java `Recolte`
3. Le service enrichit l'objet (ajout de `agriculteurId`, `dateDeclaration`, `statut=DECLAREE`)
4. L'objet Java est resérialisé en XML et validé contre `recolte.xsd`
5. Le document XML est inséré dans la collection BaseX `recoltes.xml`

**Code :**
```java
// RecolteController.java
@PostMapping(consumes = XML, produces = XML)
public Recolte declarer(@RequestBody String xml) {
    Recolte recolte = xmlMapper.parseAndValidate(xml, Recolte.class, "recolte.xsd");
    return recolteService.declarer(recolte);
}

// RecolteService.java
public Recolte declarer(Recolte recolte) {
    // Enrichissement
    recolte.setAgriculteurId(authContext.getId());
    recolte.setDateDeclaration(Dates.nowIso());
    recolte.setStatut("DECLAREE");
    // Validation métier
    Verger verger = vergerRepository.findById(recolte.getVergerId())
        .orElseThrow(/* ... */);
    // Persistence (sérialisation + validation XSD + insertion BaseX)
    Recolte saved = recolteRepository.save(recolte);
    // Notification
    notificationService.notifier(/* ... */);
    return saved;
}
```

#### Scénario 2 : Import XML planifié de référentiels externes

**Contexte :** Un système externe (ERP, SIG, partenaire) dépose périodiquement des fichiers `referentiels*.xml` dans le répertoire `data/import-inbox`. Un scheduler scanne ce répertoire toutes les heures et importe automatiquement les nouvelles données.

**Flux :**
1. Le scheduler (`ImportScheduler`) détecte le fichier `referentiels-2026-12-07.xml`
2. Le document est lu et validé contre `referentiels.xsd`
3. Le document est unmarshallé en objet `ReferentielsDoc` (classe JAXB dédiée à l'import)
4. Le service `XmlImportService` parcourt les éléments :
   - Variétés : création si nom inexistant, mise à jour sinon
   - Vergers : identification par `agriculteurEmail + nom`, création/màj
   - Ouvriers, Tracteurs, Bennes, Pressoirs : mêmes règles (clés métier)
5. Les enregistrements invalides (référence à un email inexistant) sont rejetés individuellement
6. Les entités valides sont sauvegardées en une transaction atomique
7. Un journal `ImportLog` est créé avec le bilan (créés, mis à jour, rejetés, erreurs)
8. Le fichier est déplacé vers `processed/` ou `rejected/` selon le résultat

**Code :**
```java
// XmlImportService.java
public ImportLog importer(String source, String xml, String origine, 
                          String fichier, boolean dryRun) {
    Report report = new Report();
    // 1. Validation XSD
    if (!validateXsd("referentiels.xsd", xml, report)) {
        return journaliserEchec(source, origine, fichier, report.erreurs);
    }
    // 2. Unmarshalling
    ReferentielsDoc doc = xmlMapper.fromXml(xml, ReferentielsDoc.class);
    // 3. Validation référentielle + construction du plan d'import
    Plan plan = new Plan();
    for (ReferentielsDoc.VergerItem item : doc.getVergers()) {
        Utilisateur owner = usersByEmail.get(item.getAgriculteurEmail());
        if (owner == null) {
            report.rejeter(ligne, "verger", "agriculteurEmail inconnu");
            continue;
        }
        Verger v = findOrCreateVerger(owner.getId(), item.getNom());
        v.setSuperficieHa(item.getSuperficieHa());
        // ... mise à jour des autres attributs
        plan.add(v);
        report.crees++; // ou misAJour++
    }
    // 4. Écriture atomique (si non dry-run)
    if (!dryRun) {
        store.atomically(batch -> {
            for (Object entity : plan.entities) {
                batch.save(entity); // Sérialisation + validation + insertion BaseX
            }
        });
    }
    // 5. Journalisation
    return journaliserSucces(source, origine, fichier, report);
}
```

**Document XML importé (extrait) :**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<referentiels>
  <varietes>
    <variete nom="Chemlali" description="Variété la plus répandue dans le Sahel"/>
    <variete nom="Chetoui" description="Variété du nord, huile fruitée"/>
  </varietes>
  <vergers>
    <verger agriculteurEmail="agriculteur@oliveconnect.tn" 
            nom="Verger Sfax Nord" 
            parcelle="Parcelle A-12" 
            varieteNom="Chemlali" 
            superficieHa="12.5" 
            latitude="34.7406" 
            longitude="10.7603"/>
  </vergers>
  <ouvriers>
    <ouvrier nom="Mohamed Gharbi" telephone="20111222"/>
  </ouvriers>
  <tracteurs>
    <tracteur immatriculation="123 TUN 4567" etat="BON"/>
  </tracteurs>
  <bennes>
    <benne code="BEN-800" capaciteKg="800" etat="BON"/>
  </bennes>
  <pressoirs>
    <pressoir nom="Pressoir Coopératif de Sfax" 
              latitude="34.75" longitude="10.74" 
              capaciteParDefautKg="5000"/>
  </pressoirs>
</referentiels>
```

**Journal d'import produit (XML) :**
```xml
<importLog id="iml_001">
  <source>REFERENTIELS</source>
  <origine>PLANIFIE</origine>
  <fichier>referentiels-2026-12-07.xml</fichier>
  <date>2026-12-07T10:30:00</date>
  <statut>SUCCES</statut>
  <crees>5</crees>
  <misAJour>12</misAJour>
  <rejetes>1</rejetes>
  <erreurs>
    <erreur>
      <ligne>23</ligne>
      <element>verger</element>
      <message>agriculteurEmail inconnu : inconnu@example.com</message>
    </erreur>
  </erreurs>
</importLog>
```

---

## 2.5 Interopérabilité et échanges de données

### 2.5.1 Architecture d'échange XML

Le système OliveConnect implémente deux mécanismes d'échange XML :

1. **API REST XML** : tous les endpoints acceptent et retournent du XML (`Content-Type: application/xml`)
2. **Import/Export de documents structurés** : échange batch via fichiers XML standardisés

### 2.5.2 Échanges entre modules internes

**Flux de données entre services :**

```
┌─────────────────┐  XML/HTTP  ┌──────────────────┐
│   Frontend      │◄───────────►│  REST Controller │
│  (Vue.js SPA)   │             │   (Spring Boot)  │
└─────────────────┘             └──────────────────┘
                                         │
                                         ▼ Java Objects
                                ┌──────────────────┐
                                │   Service Layer  │
                                │  (Business Logic)│
                                └──────────────────┘
                                         │
                                         ▼ JAXB Serialization
                                ┌──────────────────┐
                                │    XmlMapper     │
                                │   + XsdValidator │
                                └──────────────────┘
                                         │
                                         ▼ XML Documents
                                ┌──────────────────┐
                                │      BaseX       │
                                │   (XML Database) │
                                └──────────────────┘
```

**Exemple de requête/réponse REST :**

**Requête :** `POST /api/recoltes` (Content-Type: application/xml)
```xml
<recolte>
  <vergerId>vrg_123</vergerId>
  <type>PLANIFIEE</type>
  <dateSouhaitee>2026-12-10</dateSouhaitee>
  <quantiteEstimeeKg>5000</quantiteEstimeeKg>
  <remarques>Olives bien mûres</remarques>
</recolte>
```

**Réponse :** `201 Created` (Content-Type: application/xml)
```xml
<recolte id="rec_456">
  <vergerId>vrg_123</vergerId>
  <agriculteurId>usr_789</agriculteurId>
  <type>PLANIFIEE</type>
  <dateSouhaitee>2026-12-10</dateSouhaitee>
  <quantiteEstimeeKg>5000</quantiteEstimeeKg>
  <remarques>Olives bien mûres</remarques>
  <statut>DECLAREE</statut>
  <dateDeclaration>2026-12-07T14:35:12</dateDeclaration>
</recolte>
```

### 2.5.3 Échanges avec systèmes externes

**Scénario : Import planifié de données météorologiques**

Un service météorologique externe dépose quotidiennement un fichier `dynamiques-meteo-YYYY-MM-DD.xml` contenant les prévisions et relevés. Ce fichier est automatiquement importé.

**Document XML externe :**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<donneesDynamiques>
  <meteo date="2026-12-07" zone="Sfax" pluieMm="12.5" 
         temperatureC="14" risque="PLUIE"/>
  <meteo date="2026-12-08" zone="Sfax" pluieMm="0" 
         temperatureC="17.5" risque="AUCUN"/>
</donneesDynamiques>
```

**Traitement :**
1. Validation contre `donneesDynamiques.xsd`
2. Parsing des éléments `<meteo>`
3. Insertion/mise à jour dans la collection BaseX `meteoReleves.xml`
4. Les agriculteurs et responsables de collecte consultent ces données via l'interface web

**Avantages de cette architecture :**
- **Découplage** : les systèmes externes ne connaissent pas la structure interne de BaseX
- **Validation robuste** : rejet des documents mal formés avant toute persistence
- **Traçabilité** : chaque import est journalisé avec le détail des erreurs
- **Rejeu possible** : les fichiers rejetés peuvent être corrigés et redéposés

### 2.5.4 Format d'échange standardisé

Les documents `referentiels.xml` et `donneesDynamiques.xml` constituent le **contrat d'interface XML** pour l'échange de données avec des systèmes tiers (ERP agricole, SIG, IoT capteurs, partenaires logistiques).

**Caractéristiques du format d'échange :**
- **Clés métier** : identification par noms/emails/codes (pas d'identifiants UUID)
- **Validation stricte** : conformité XSD obligatoire
- **Idempotence** : un même document peut être importé plusieurs fois (upsert automatique)
- **Granularité** : chaque document peut contenir un sous-ensemble des données (ex. seulement les vergers)

---

## 2.6 Intégration XML et base de données

### 2.6.1 Architecture de persistance hybride

Contrairement aux architectures classiques utilisant une base de données relationnelle (PostgreSQL, MySQL) puis une couche de sérialisation XML pour les API, OliveConnect adopte une architecture **XML-first** :

```
┌──────────────────────────────────────────────┐
│          Couche Application (Spring)         │
│  Controllers → Services → Repositories       │
└──────────────────────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │       XmlStore (Facade)     │
        │  - CRUD générique           │
        │  - Validation XSD           │
        │  - Transactions atomiques   │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  BaseX 13.1 (Embedded)      │
        │  - Stockage XML natif       │
        │  - Indexation XQuery        │
        │  - Base de données "oliveconnect" │
        │  - Collections XML (1 par entité) │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Système de fichiers        │
        │  ./data/basex/              │
        │  - Database files           │
        │  - Indexes                  │
        └─────────────────────────────┘
```

**Organisation des collections BaseX :**

Toutes les entités sont stockées dans la base de données `oliveconnect`. Chaque type d'entité correspond à un document XML distinct :

| Collection BaseX | Document XML | Élément racine | Nombre d'entités (exemple) |
|------------------|--------------|----------------|---------------------------|
| `utilisateurs.xml` | `<utilisateurs>` | Contient N `<utilisateur>` | ~50 utilisateurs |
| `vergers.xml` | `<vergers>` | Contient N `<verger>` | ~200 vergers |
| `recoltes.xml` | `<recoltes>` | Contient N `<recolte>` | ~1000 récoltes |
| `tournees.xml` | `<tournees>` | Contient N `<tournee>` | ~300 tournées |
| `alertes.xml` | `<alertes>` | Contient N `<alerte>` | ~150 alertes |
| `pressoirs.xml` | `<pressoirs>` | Contient N `<pressoir>` | ~5 pressoirs |
| ... | ... | ... | ... |

**Exemple de structure d'un document collection :**
```xml
<!-- vergers.xml dans BaseX -->
<vergers>
  <verger id="vrg_001">
    <agriculteurId>usr_123</agriculteurId>
    <nom>Verger Sfax Nord</nom>
    <parcelle>Parcelle A-12</parcelle>
    <varieteId>var_456</varieteId>
    <superficieHa>12.5</superficieHa>
    <latitude>34.7406</latitude>
    <longitude>10.7603</longitude>
    <statut>A_RECOLTER</statut>
    <maturite>EN_MATURATION</maturite>
  </verger>
  <verger id="vrg_002">
    <!-- ... autre verger ... -->
  </verger>
  <!-- ... autres vergers ... -->
</vergers>
```

### 2.6.2 Synchronisation et cohérence des données

**Mécanismes de cohérence :**

1. **Validation XSD avant écriture** : toute entité persistée est sérialisée en XML puis validée contre son schéma XSD. Si la validation échoue, l'écriture est rejetée.

2. **Transactions atomiques** : la méthode `XmlStore.atomically()` garantit qu'un ensemble d'opérations (créations, mises à jour, suppressions) est exécuté de manière atomique. En cas d'erreur, aucune modification n'est appliquée.

```java
// Exemple : création d'une tournée avec mise à jour des récoltes associées
store.atomically(batch -> {
    batch.save(tournee);
    for (Tournee.Etape etape : tournee.getEtapes()) {
        Recolte recolte = recolteRepository.findById(etape.getRecolteId()).orElseThrow();
        recolte.setStatut("PLANIFIEE");
        recolte.setTourneeId(tournee.getId());
        batch.save(recolte);
    }
    verger.setStatut("EN_COURS");
    batch.save(verger);
});
```

3. **Verrouillage en lecture/écriture** : `XmlStore` utilise un `ReentrantReadWriteLock` pour permettre des lectures concurrentes mais garantir l'exclusivité des écritures.

4. **Intégrité référentielle vérifiée en Java** : avant chaque opération métier, les services vérifient que les identifiants référencés existent. Par exemple, lors de la création d'une récolte, le service vérifie que le `vergerId` correspond à un verger existant.

**Limites de cohérence :**

Contrairement à une base de données relationnelle avec contraintes de clés étrangères (FOREIGN KEY), BaseX ne vérifie pas automatiquement l'intégrité référentielle. Cette responsabilité incombe à la couche service Java. Cela offre plus de flexibilité mais nécessite une discipline stricte dans le code métier.

### 2.6.3 Mécanismes d'import/export avec synchronisation

**Export XML depuis BaseX vers systèmes externes :**

Le service `XmlExportService` permet de générer des documents XML structurés à partir des données BaseX, pour les partager avec des systèmes tiers.

**Code :**
```java
@Service
public class XmlExportService {
    public String export(String type) {
        if ("REFERENTIELS".equals(type)) return marshal(referentiels());
        if ("DYNAMIQUES".equals(type)) return marshal(dynamiques());
        throw new ApiException(...);
    }

    private ReferentielsDoc referentiels() {
        ReferentielsDoc doc = new ReferentielsDoc();
        // Lecture BaseX via repositories
        for (Variete v : varieteRepository.findAll()) {
            ReferentielsDoc.VarieteItem item = new ReferentielsDoc.VarieteItem();
            item.setNom(v.getNom());
            item.setDescription(v.getDescription());
            doc.getVarietes().add(item);
        }
        for (Verger v : vergerRepository.findAll()) {
            String email = utilisateurRepository.findById(v.getAgriculteurId())
                .map(Utilisateur::getEmail).orElse(null);
            String varieteNom = varieteRepository.findById(v.getVarieteId())
                .map(Variete::getNom).orElse(null);
            if (email == null || varieteNom == null) continue;
            ReferentielsDoc.VergerItem item = new ReferentielsDoc.VergerItem();
            item.setAgriculteurEmail(email); // Clé métier (export)
            item.setNom(v.getNom());
            item.setVarieteNom(varieteNom); // Clé métier (export)
            item.setSuperficieHa(v.getSuperficieHa());
            // ... autres champs
            doc.getVergers().add(item);
        }
        return doc;
    }
}
```

**Flux d'export :**
1. L'administrateur clique sur "Exporter les référentiels" dans l'interface web
2. Requête HTTP : `GET /api/xml/export?type=REFERENTIELS`
3. Le service lit toutes les entités depuis BaseX
4. Les identifiants internes (UUID) sont convertis en clés métier (noms, emails)
5. Un document XML conforme à `referentiels.xsd` est généré et retourné
6. L'administrateur peut envoyer ce fichier à un partenaire ou le réimporter ailleurs

**Import XML vers BaseX avec réconciliation :**

Le service `XmlImportService` permet d'importer des données depuis des systèmes externes. La réconciliation s'effectue par **clés métier** (et non par identifiants UUID).

**Stratégie de réconciliation :**

| Entité | Clé métier | Stratégie |
|--------|-----------|-----------|
| Variété | `nom` | Si existe : mise à jour de `description` ; sinon : création |
| Verger | `agriculteurEmail + nom` | Si existe : mise à jour de `superficieHa`, `latitude`, etc. ; sinon : création |
| Ouvrier | `nom + telephone` | Si existe : aucune modification ; sinon : création |
| Tracteur | `immatriculation` | Si existe : mise à jour de `etat` ; sinon : création |
| Pressoir | `nom` | Si existe : mise à jour de `capaciteParDefautKg` ; sinon : création |
| MeteoReleve | `date + zone` | Si existe : mise à jour de `pluieMm`, `temperatureC`, `risque` ; sinon : création |
| Capacité Pressoir | `pressoirNom + date` | Si existe : mise à jour de `kg` ; sinon : ajout de la capacité |

**Exemple de réconciliation d'un verger :**
```java
// XmlImportService.java
Map<String, Verger> vergers = vergersByOwnerAndName(); // Clé : "userId|nom"
for (ReferentielsDoc.VergerItem item : doc.getVergers()) {
    Utilisateur owner = usersByEmail.get(item.getAgriculteurEmail());
    if (owner == null) {
        report.rejeter("agriculteurEmail inconnu");
        continue;
    }
    String key = owner.getId() + "|" + item.getNom().toLowerCase();
    Verger v = vergers.get(key);
    if (v == null) {
        // Création
        v = new Verger();
        v.setId(Ids.newId());
        v.setAgriculteurId(owner.getId());
        v.setNom(item.getNom());
        report.crees++;
    } else {
        // Mise à jour
        report.misAJour++;
    }
    v.setSuperficieHa(item.getSuperficieHa());
    v.setVarieteId(varietesByName.get(item.getVarieteNom()).getId());
    // ... autres champs
    plan.add(v);
}
```

### 2.6.4 Gestion des identifiants et cohérence

**Identifiants techniques (UUID) vs clés métier :**

- **Stockage interne (BaseX)** : chaque entité possède un attribut `id` de type UUID (ex. `vrg_001`, `usr_123`)
- **Échanges externes (import/export)** : utilisation de **clés métier** (noms, emails, codes) pour identifier les entités

**Génération automatique des identifiants :**
```java
// XmlStore.java
public <T> T save(T entity) {
    String id = getId(entity);
    if (id == null || id.isBlank()) {
        setId(entity, Ids.newId()); // Génération UUID
    }
    // ... validation XSD + persistence
}

// Ids.java
public class Ids {
    private static final String CHARS = "0123456789abcdefghijklmnopqrstuvwxyz";
    private static final int LEN = 12;
    private static final Random RNG = new SecureRandom();

    public static String newId() {
        StringBuilder sb = new StringBuilder(LEN);
        for (int i = 0; i < LEN; i++) {
            sb.append(CHARS.charAt(RNG.nextInt(CHARS.length())));
        }
        return sb.toString();
    }
}
```

**Avantages de cette architecture :**
- **Pas de collision d'identifiants** : les UUID sont uniques même dans des environnements distribués
- **Import idempotent** : un même document peut être importé plusieurs fois (upsert)
- **Interopérabilité** : les systèmes externes n'ont pas besoin de connaître les identifiants internes

**Défis et limitations :**

1. **Pas de contraintes de clés étrangères natives** : la cohérence référentielle doit être vérifiée manuellement en Java
2. **Performance des requêtes complexes** : BaseX est optimisé pour XML/XQuery, mais les jointures multiples peuvent être moins performantes qu'en SQL
3. **Pas de support natif des transactions ACID multi-documents** : la transaction atomique est implémentée en Java via `XmlStore.atomically()`, avec un verrou global

---

## Conclusion de la section 2

Le système OliveConnect repose sur une architecture **XML-first** complète, intégrant :

- **25 schémas XSD** définissant rigoureusement la structure de toutes les entités métier
- **Validation systématique** avant toute persistence, garantissant la conformité des données
- **Sérialisation/désérialisation JAXB** automatique entre objets Java et documents XML
- **BaseX 13.1** comme base de données XML native, offrant performance et flexibilité
- **Mécanismes d'import/export XML** permettant l'interopérabilité avec des systèmes externes
- **Réconciliation par clés métier** pour la synchronisation des données importées
- **Transactions atomiques** pour maintenir la cohérence lors d'opérations multiples

Cette architecture offre une **traçabilité complète** (chaque entité est un document XML lisible), une **validation robuste** (tout document non conforme XSD est rejeté), et une **interopérabilité maximale** (échanges standardisés via XML). Les compromis principaux résident dans la complexité de la gestion manuelle de l'intégrité référentielle et les performances potentiellement inférieures pour des requêtes très complexes comparées à une base relationnelle SQL.

Les points forts de cette implémentation sont :
- ✅ Validation XSD exhaustive et cohérente
- ✅ Sérialisation/désérialisation automatique via JAXB
- ✅ Import/export XML fonctionnels avec journalisation détaillée
- ✅ Transactions atomiques pour les opérations critiques
- ✅ Interopérabilité via documents XML standardisés

Les limitations identifiées :
- ⚠️ Pas de contraintes de clés étrangères natives (gérées en Java)
- ⚠️ Pas de support d'héritage XML dans les schémas XSD (choix de conception)
- ⚠️ Performances des requêtes complexes potentiellement inférieures au SQL relationnel
