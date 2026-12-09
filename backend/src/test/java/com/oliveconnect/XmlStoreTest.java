package com.oliveconnect;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.xml.XmlStore;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class XmlStoreTest extends AbstractApiTest {

    @Autowired
    private XmlStore store;

    private Utilisateur createValidUser(String email) {
        Utilisateur u = new Utilisateur();
        u.setNom("Dupont");
        u.setPrenom("Jean");
        u.setEmail(email);
        u.setTelephone("12345678");
        u.setRole("AGRICULTEUR");
        return u;
    }

    @Test
    void saveAndFindById() {
        Utilisateur u = createValidUser("test1@store.com");
        Utilisateur saved = store.save(u);
        assertThat(saved.getId()).isNotBlank();

        Optional<Utilisateur> found = store.findById(Utilisateur.class, saved.getId());
        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("test1@store.com");
    }

    @Test
    void saveReplacesExisting() {
        Utilisateur u = createValidUser("test2@store.com");
        Utilisateur saved = store.save(u);
        String id = saved.getId();

        saved.setNom("Modifié");
        store.save(saved);

        Optional<Utilisateur> found = store.findById(Utilisateur.class, id);
        assertThat(found).isPresent();
        assertThat(found.get().getNom()).isEqualTo("Modifié");
    }

    @Test
    void findAllReturnsAllSaved() {
        store.save(createValidUser("list1@store.com"));
        store.save(createValidUser("list2@store.com"));

        List<Utilisateur> all = store.findAll(Utilisateur.class);
        assertThat(all.size()).isGreaterThanOrEqualTo(2);
    }

    @Test
    void deleteById() {
        Utilisateur u = store.save(createValidUser("delete@store.com"));
        store.deleteById(Utilisateur.class, u.getId());

        Optional<Utilisateur> found = store.findById(Utilisateur.class, u.getId());
        assertThat(found).isEmpty();
    }

    @Test
    void atomically_allOrNothingOnValidationFailure() {
        // One valid, one invalid (missing required fields)
        Utilisateur valid = createValidUser("atomic_valid@store.com");
        Utilisateur invalid = new Utilisateur(); // missing required fields

        assertThatThrownBy(() -> store.atomically(batch -> {
            batch.save(valid);
            batch.save(invalid);
        })).isInstanceOf(ApiException.class);

        // The valid entity should NOT have been saved (all-or-nothing: validateAll throws first)
        List<Utilisateur> all = store.findAll(Utilisateur.class);
        boolean validFound = all.stream()
                .anyMatch(u -> "atomic_valid@store.com".equals(u.getEmail()));
        assertThat(validFound).isFalse();
    }

    @Test
    void putAndGetDocument() {
        String xml = "<export><item>test</item></export>";
        store.putDocument("exports/test.xml", xml, null);

        Optional<String> result = store.getDocument("exports/test.xml");
        assertThat(result).isPresent();
        assertThat(result.get()).contains("test");
    }

    @Test
    void getDocumentReturnsEmptyForMissing() {
        Optional<String> result = store.getDocument("exports/nonexistent-" + System.nanoTime() + ".xml");
        assertThat(result).isEmpty();
    }
}
