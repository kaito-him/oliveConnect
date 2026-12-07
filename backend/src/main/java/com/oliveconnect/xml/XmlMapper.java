package com.oliveconnect.xml;

import com.oliveconnect.common.ApiException;
import jakarta.xml.bind.JAXBContext;
import jakarta.xml.bind.JAXBException;
import jakarta.xml.bind.Marshaller;
import jakarta.xml.bind.Unmarshaller;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import javax.xml.XMLConstants;
import javax.xml.parsers.SAXParserFactory;
import javax.xml.transform.sax.SAXSource;
import java.io.StringReader;
import java.io.StringWriter;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class XmlMapper {

    private final ConcurrentHashMap<Class<?>, JAXBContext> contextCache = new ConcurrentHashMap<>();
    private final XsdValidator xsdValidator;

    public XmlMapper(XsdValidator xsdValidator) {
        this.xsdValidator = xsdValidator;
    }

    public String toXml(Object obj) {
        try {
            JAXBContext ctx = getContext(obj.getClass());
            Marshaller marshaller = ctx.createMarshaller();
            marshaller.setProperty(Marshaller.JAXB_FORMATTED_OUTPUT, false);
            marshaller.setProperty(Marshaller.JAXB_FRAGMENT, false);
            StringWriter sw = new StringWriter();
            marshaller.marshal(obj, sw);
            return sw.toString();
        } catch (JAXBException e) {
            throw new RuntimeException("Erreur de sérialisation XML", e);
        }
    }

    @SuppressWarnings("unchecked")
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

    @SuppressWarnings("unchecked")
    public <T> T parseAndValidate(String xml, Class<T> clazz, String xsdName) {
        // 1. Well-formed check via XSD validator (which also validates)
        xsdValidator.validate(xml, xsdName);
        // 2. Unmarshal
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

    private SAXSource createSecureSaxSource(String xml) {
        try {
            SAXParserFactory spf = SAXParserFactory.newInstance();
            // Disable XXE
            spf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            spf.setFeature("http://xml.org/sax/features/external-general-entities", false);
            spf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
            spf.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
            spf.setNamespaceAware(true);
            return new SAXSource(spf.newSAXParser().getXMLReader(),
                    new org.xml.sax.InputSource(new StringReader(xml)));
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_XML",
                    "XML mal formé : " + e.getMessage());
        }
    }

    private JAXBContext getContext(Class<?> clazz) {
        return contextCache.computeIfAbsent(clazz, c -> {
            try {
                return JAXBContext.newInstance(c);
            } catch (JAXBException e) {
                throw new RuntimeException("Impossible de créer le JAXBContext pour " + c, e);
            }
        });
    }
}
