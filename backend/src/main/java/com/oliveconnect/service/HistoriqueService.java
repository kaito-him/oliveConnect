package com.oliveconnect.service;

import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Dates;
import com.oliveconnect.model.Historique;
import com.oliveconnect.repository.HistoriqueRepository;
import org.springframework.stereotype.Service;

@Service
public class HistoriqueService {

    private final HistoriqueRepository historiqueRepository;

    public HistoriqueService(HistoriqueRepository historiqueRepository) {
        this.historiqueRepository = historiqueRepository;
    }

    public void record(String objetType, String objetId, String statut, String commentaire) {
        Historique h = new Historique();
        h.setObjetType(objetType);
        h.setObjetId(objetId);
        h.setStatut(statut);
        h.setCommentaire(commentaire);
        h.setDate(Dates.nowIso());

        AuthContext.CurrentUser user = AuthContext.current();
        h.setActeurId(user != null ? user.getId() : "systeme");

        historiqueRepository.save(h);
    }
}
