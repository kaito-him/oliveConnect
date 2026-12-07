package com.oliveconnect.xml;

import com.oliveconnect.common.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.xml.sax.SAXParseException;

import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.Schema;
import javax.xml.validation.SchemaFactory;
import javax.xml.validation.Validator;
import java.io.StringReader;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class XsdValidator {

    private static final String XSD_BASE = "/xsd/";
    private final ConcurrentHashMap<String, Schema> schemaCache = new ConcurrentHashMap<>();

    public void validate(String xml, String xsdName) {
        Schema schema = schemaCache.computeIfAbsent(xsdName, this::loadSchema);
        List<String> errors = new ArrayList<>();
        try {
            Validator validator = schema.newValidator();
            final List<String> localErrors = errors;
            validator.setErrorHandler(new org.xml.sax.ErrorHandler() {
                @Override
                public void warning(SAXParseException e) {}

                @Override
                public void error(SAXParseException e) {
                    localErrors.add(formatError(e));
                }

                @Override
                public void fatalError(SAXParseException e) {
                    localErrors.add(formatError(e));
                }
            });
            validator.validate(new StreamSource(new StringReader(xml)));
        } catch (Exception e) {
            if (errors.isEmpty()) {
                errors.add(e.getMessage());
            }
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Validation XSD échouée", errors);
        }
    }

    private Schema loadSchema(String xsdName) {
        try {
            var url = getClass().getResource(XSD_BASE + xsdName);
            if (url == null) {
                throw new IllegalArgumentException("XSD introuvable : " + xsdName);
            }
            SchemaFactory factory = SchemaFactory.newInstance(
                    javax.xml.XMLConstants.W3C_XML_SCHEMA_NS_URI);
            factory.setFeature(javax.xml.XMLConstants.FEATURE_SECURE_PROCESSING, true);
            return factory.newSchema(url);
        } catch (Exception e) {
            throw new IllegalStateException("Impossible de charger le XSD : " + xsdName, e);
        }
    }

    private String formatError(SAXParseException e) {
        return "ligne " + e.getLineNumber() + ", col " + e.getColumnNumber() + " : " + e.getMessage();
    }
}
