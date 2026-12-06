import { request } from "./http.js";

export const expertService = {
  getExperts(token) {
    return request("GET", "/experts", token);
  },

  addExpert(token, payload) {
    return request("POST", "/experts", token, payload);
  },

  editExpert(token, payload) {
    return request("PUT", `/experts/${payload._id}`, token, payload);
  },

  removeExpert(token, id) {
    return request("DELETE", `/experts/${id}`, token);
  }
};

export default expertService;
