package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.UtilisateurRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class DashboardApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;

    private Utilisateur staff;
    private Utilisateur farmer;
    private String staffToken;
    private String farmerToken;

    @BeforeEach
    void setUp() {
        staff = newUser("RESPONSABLE_COLLECTE");
        farmer = newUser("AGRICULTEUR");
        
        staffToken = token(staff.getId());
        farmerToken = token(farmer.getId());
    }

    // ── Staff can access dashboard ────────────────────────────────────────────

    @Test
    void dashboard_staff_returns200() throws Exception {
        xmlGet("/dashboard", staffToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/dashboard/rendementKgParHa").exists())
            .andExpect(xpath("/dashboard/delaiMoyenJours").exists())
            .andExpect(xpath("/dashboard/tauxRemplissageBennesPct").exists());
    }

    // ── Farmer cannot access dashboard ────────────────────────────────────────

    @Test
    void dashboard_farmer_returns403() throws Exception {
        xmlGet("/dashboard", farmerToken)
            .andExpect(status().isForbidden());
    }

    // ── Empty dataset returns zeros ────────────────────────────────────────────

    @Test
    void dashboard_emptyDataset_returnsZeros() throws Exception {
        xmlGet("/dashboard", staffToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/dashboard/rendementKgParHa").number(0.0))
            .andExpect(xpath("/dashboard/quantiteTotaleRecolteeKg").number(0.0));
    }

    // ── Helper methods ────────────────────────────────────────────────────────

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setNom("Nom");
        u.setPrenom("Prenom");
        u.setEmail("user" + System.nanoTime() + "@example.com");
        u.setTelephone("0612345678");
        u.setRole(role);
        u.setStatut("ACTIF");
        u.setMotDePasseHash(PasswordHasher.hash("Pass1234!"));
        u.setDateCreation(Dates.nowIso());
        utilisateurRepository.save(u);
        return u;
    }
}
