import { http } from './httpClient.js';
import { Dashboard } from '../models/Dashboard.js';

export const dashboardService = {
  async getDashboard(debut = null, fin = null) {
    let url = '/dashboard';
    const params = [];
    
    if (debut) params.push(`debut=${debut}`);
    if (fin) params.push(`fin=${fin}`);
    
    if (params.length > 0) {
      url += '?' + params.join('&');
    }
    
    const root = await http.get(url);
    return Dashboard.fromXml(root);
  }
};
