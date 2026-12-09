package com.oliveconnect;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.xml.XsdValidator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class XsdValidatorTest extends AbstractApiTest {

    @Autowired
    private XsdValidator validator;

    @Test
    void validUtilisateurPassesValidation() {
        String xml = """
                <utilisateur id="u1">
                  <nom>Dupont</nom>
                  <prenom>Jean</prenom>
                  <email>jean@example.com</email>
                  <telephone>12345678</telephone>
                  <role>AGRICULTEUR</role>
                </utilisateur>
                """;
        // Should not throw
        validator.validate(xml, "utilisateur.xsd");
    }

    @Test
    void invalidUtilisateurFailsWithDetails() {
        // Missing required fields: nom, prenom, email, telephone, role
        String xml = "<utilisateur><commune>Sfax</commune></utilisateur>";

        assertThatThrownBy(() -> validator.validate(xml, "utilisateur.xsd"))
                .isInstanceOf(ApiException.class)
                .satisfies(ex -> {
                    ApiException ae = (ApiException) ex;
                    assertThat(ae.getStatus()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
                    assertThat(ae.getCode()).isEqualTo("VALIDATION_ERROR");
                    assertThat(ae.getDetails()).isNotEmpty();
                });
    }

    @Test
    void invalidRoleEnumFails() {
        String xml = """
                <utilisateur id="u2">
                  <nom>Test</nom>
                  <prenom>User</prenom>
                  <email>test@example.com</email>
                  <telephone>12345678</telephone>
                  <role>ROLE_INVALIDE</role>
                </utilisateur>
                """;

        assertThatThrownBy(() -> validator.validate(xml, "utilisateur.xsd"))
                .isInstanceOf(ApiException.class)
                .satisfies(ex -> {
                    ApiException ae = (ApiException) ex;
                    assertThat(ae.getStatus()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
                    assertThat(ae.getDetails()).isNotEmpty();
                    assertThat(ae.getDetails().get(0)).contains("ligne");
                });
    }
}
