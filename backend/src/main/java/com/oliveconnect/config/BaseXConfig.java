package com.oliveconnect.config;

import org.basex.core.Context;
import org.basex.core.MainOptions;
import org.basex.core.cmd.CreateDB;
import org.basex.core.cmd.Open;
import org.basex.io.serial.SerializerOptions;
import org.basex.util.options.Options;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class BaseXConfig {

    private static final Logger log = LoggerFactory.getLogger(BaseXConfig.class);

    @Value("${oliveconnect.basex.path}")
    private String basexPath;

    @Bean(destroyMethod = "close")
    public Context basexContext() throws Exception {
        // Must set org.basex.path BEFORE creating the Context
        System.setProperty("org.basex.path", basexPath);

        Context context = new Context();

        // Check if database "oliveconnect" exists using the Databases API (no XQuery needed)
        boolean existed = context.databases.list().contains("oliveconnect");

        if (!existed) {
            log.info("Création de la base de données BaseX 'oliveconnect'");
            // CreateDB creates AND opens the database in the context
            new CreateDB("oliveconnect").execute(context);
        } else {
            log.info("Base de données BaseX 'oliveconnect' déjà existante");
            // Open the database so it stays pinned in the context
            // This avoids file-lock acquisition on every XQuery operation
            new Open("oliveconnect").execute(context);
        }

        // Configure serialization: no indent, no XML declaration
        SerializerOptions serOpts = context.options.get(MainOptions.SERIALIZER);
        serOpts.set(SerializerOptions.INDENT, Options.YesNo.NO);
        serOpts.set(SerializerOptions.OMIT_XML_DECLARATION, Options.YesNo.YES);

        return context;
    }
}
