package com.oliveconnect.service;

import com.oliveconnect.model.Parametres;
import com.oliveconnect.repository.ParametresRepository;
import org.springframework.stereotype.Service;

@Service
public class ParametreService {

    private final ParametresRepository parametresRepository;

    public ParametreService(ParametresRepository parametresRepository) {
        this.parametresRepository = parametresRepository;
    }

    public Parametres get() {
        return parametresRepository.findMain().orElseGet(() -> {
            Parametres p = new Parametres();
            p.setId("main");
            p.setNotificationEmailActive(true);
            p.setNotificationSmsActive(false);
            p.setCoopLatitude(34.7406);
            p.setCoopLongitude(10.7603);
            p.setSeuilStockDefaut(5);
            p.setMaxEssaisConnexion(5);
            p.setDureeSessionHeures(8);
            return parametresRepository.save(p);
        });
    }

    public Parametres update(Parametres updated) {
        updated.setId("main");
        return parametresRepository.save(updated);
    }
}
