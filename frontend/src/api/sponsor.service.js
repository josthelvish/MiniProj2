import { request } from "./http.js";

export const sponsorService = {
  getSponsors(token) {
    return request("GET", "/sponsors", token);
  },

  addSponsor(token, payload) {
    return request("POST", "/sponsors", token, payload);
  },

  editSponsor(token, payload) {
    return request("PUT", `/sponsors/${payload._id}`, token, payload);
  },

  removeSponsor(token, id) {
    return request("DELETE", `/sponsors/${id}`, token);
  },

  // Define a lista completa de animais patrocinados (sem repetições, garantido pela API)
  setSponsorAnimals(token, id, animals) {
    return request("PUT", `/sponsors/${id}/animals`, token, { animals });
  }
};

export default sponsorService;
