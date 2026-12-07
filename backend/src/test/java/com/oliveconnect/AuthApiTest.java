package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.xml.XmlMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class AuthApiTest extends AbstractApiTest {

    private static final String PASSWORD = "Passw0rd!";

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private XmlMapper xmlMapper;

    private Utilisateur insertUser(String email, String statut) {
        Utilisateur u = new Utilisateur();
        u.setEmail(email);
        u.setNom("Test");
        u.setPrenom("Utilisateur");
        u.setTelephone("00000000");
        u.setRole("AGRICULTEUR");
        u.setStatut(statut);
        u.setMotDePasseHash(PasswordHasher.hash(PASSWORD));
        u.setDateCreation(Dates.nowIso());
        return utilisateurRepository.save(u);
    }

    private String loginXml(String email, String password) {
        return "<login><email>" + email + "</email><motDePasse>" + password + "</motDePasse></login>";
    }

    @Test
    void loginSuccess_returnsSessionWithoutHash() throws Exception {
        insertUser("ok@test.tn", "ACTIF");

        // case-insensitive email lookup
        xmlPost("/auth/login", loginXml("OK@Test.tn", PASSWORD), null)
                .andExpect(status().isOk())
                .andExpect(xpath("/session/token").exists())
                .andExpect(xpath("/session/expiresAt").exists())
                .andExpect(xpath("/session/utilisateur/email").string("ok@test.tn"))
                .andExpect(content().string(not(containsString("motDePasseHash"))));
    }

    @Test
    void wrongPasswordAndUnknownEmail_giveSame401() throws Exception {
        insertUser("wrong@test.tn", "ACTIF");

        String wrongPwd = xmlPost("/auth/login", loginXml("wrong@test.tn", "mauvais"), null)
                .andExpect(status().isUnauthorized())
                .andExpect(xpath("/error/code").string("BAD_CREDENTIALS"))
                .andReturn().getResponse().getContentAsString();
        String unknown = xmlPost("/auth/login", loginXml("inconnu@test.tn", "mauvais"), null)
                .andExpect(status().isUnauthorized())
                .andExpect(xpath("/error/code").string("BAD_CREDENTIALS"))
                .andReturn().getResponse().getContentAsString();

        org.junit.jupiter.api.Assertions.assertEquals(wrongPwd, unknown);
    }

    @Test
    void invalidBody_returns422() throws Exception {
        xmlPost("/auth/login", loginXml("pas-un-email", PASSWORD), null)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void pendingAccount_returns403() throws Exception {
        insertUser("pending@test.tn", "EN_ATTENTE");
        xmlPost("/auth/login", loginXml("pending@test.tn", PASSWORD), null)
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("ACCOUNT_PENDING"));
    }

    @Test
    void refusedAndDisabledAccounts_return403() throws Exception {
        insertUser("refused@test.tn", "REFUSE");
        insertUser("disabled@test.tn", "DESACTIVE");
        xmlPost("/auth/login", loginXml("refused@test.tn", PASSWORD), null)
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("ACCOUNT_REFUSED"));
        xmlPost("/auth/login", loginXml("disabled@test.tn", PASSWORD), null)
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("ACCOUNT_DISABLED"));
    }

    @Test
    void lockoutAfterMaxAttempts_returns429_evenWithGoodPassword() throws Exception {
        insertUser("lock@test.tn", "ACTIF");
        for (int i = 0; i < 5; i++) { // default maxEssaisConnexion = 5
            xmlPost("/auth/login", loginXml("lock@test.tn", "mauvais"), null)
                    .andExpect(status().isUnauthorized());
        }
        xmlPost("/auth/login", loginXml("lock@test.tn", PASSWORD), null)
                .andExpect(status().isTooManyRequests())
                .andExpect(xpath("/error/code").string("TOO_MANY_ATTEMPTS"));
    }

    @Test
    void logoutInvalidatesToken_andMeRequiresAuth() throws Exception {
        insertUser("logout@test.tn", "ACTIF");
        MvcResult res = xmlPost("/auth/login", loginXml("logout@test.tn", PASSWORD), null)
                .andExpect(status().isOk()).andReturn();
        Matcher m = Pattern.compile("<token>([^<]+)</token>").matcher(res.getResponse().getContentAsString());
        org.junit.jupiter.api.Assertions.assertTrue(m.find());
        String token = m.group(1);

        xmlGet("/auth/me", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/email").string("logout@test.tn"));

        xmlPost("/auth/logout", "", token).andExpect(status().isNoContent());

        xmlGet("/auth/me", token).andExpect(status().isUnauthorized());
        xmlGet("/auth/me").andExpect(status().isUnauthorized());
    }
}
