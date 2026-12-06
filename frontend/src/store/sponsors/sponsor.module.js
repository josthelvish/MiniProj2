import sponsorService from "@/api/sponsor.service";
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import {
  // Actions
  FETCH_SPONSORS,
  ADD_SPONSOR,
  EDIT_SPONSOR,
  REMOVE_SPONSOR,
  SET_SPONSOR_ANIMALS,
  // Mutations
  SET_SPONSORS,
  SET_MESSAGE
} from "./sponsor.constants";

const state = {
  sponsors: [],
  message: ""
};

const getters = {
  getSponsors: state => state.sponsors,
  getSponsorById: state => id =>
    state.sponsors.find(sponsor => sponsor._id === id),
  getMessage: state => state.message
};

const actions = {
  [FETCH_SPONSORS]: ({ commit, rootState }) => {
    return new Promise((resolve, reject) => {
      sponsorService.getSponsors(rootState.auth.token).then(
        res => {
          commit(SET_SPONSORS, res.body);
          resolve(res);
        },
        err => {
          commit(SET_MESSAGE, err.message);
          reject(err);
        }
      );
    });
  },
  [ADD_SPONSOR]: ({ commit, rootState }, payload) => {
    return new Promise((resolve, reject) => {
      sponsorService.addSponsor(rootState.auth.token, payload).then(
        res => {
          commit(
            SET_MESSAGE,
            `O patrocinador ${res.body.name} foi adicionado com sucesso!`
          );
          resolve(res.body);
        },
        err => {
          commit(SET_MESSAGE, err.message);
          reject(err);
        }
      );
    });
  },
  [EDIT_SPONSOR]: ({ commit, rootState }, payload) => {
    return new Promise((resolve, reject) => {
      sponsorService.editSponsor(rootState.auth.token, payload).then(
        res => {
          commit(
            SET_MESSAGE,
            `O patrocinador ${res.body.name} foi atualizado com sucesso!`
          );
          resolve(res.body);
        },
        err => {
          commit(SET_MESSAGE, err.message);
          reject(err);
        }
      );
    });
  },
  [REMOVE_SPONSOR]: ({ commit, rootState }, id) => {
    return new Promise((resolve, reject) => {
      sponsorService.removeSponsor(rootState.auth.token, id).then(
        res => {
          // a API retira o patrocinador dos animais e indica quantos foram atualizados
          const total = res.body ? res.body.animalsUpdated : 0;
          commit(
            SET_MESSAGE,
            total > 0
              ? `O patrocinador foi removido e retirado de ${total} ${
                  total === 1 ? "animal" : "animais"
                }.`
              : "O patrocinador foi removido com sucesso!"
          );
          resolve(res);
        },
        err => {
          commit(SET_MESSAGE, err.message);
          reject(err);
        }
      );
    });
  },
  // Define a lista completa de animais patrocinados e atualiza os animais na store.
  [SET_SPONSOR_ANIMALS]: ({ commit, dispatch, rootState }, { id, animals }) => {
    return new Promise((resolve, reject) => {
      sponsorService.setSponsorAnimals(rootState.auth.token, id, animals).then(
        res => {
          dispatch(`animal/${FETCH_ANIMALS}`, null, { root: true }).then(
            () => resolve(res.body),
            () => resolve(res.body)
          );
        },
        err => {
          commit(SET_MESSAGE, err.message);
          reject(err);
        }
      );
    });
  }
};

export const mutations = {
  [SET_SPONSORS]: (state, sponsors) => {
    state.sponsors = sponsors;
  },
  [SET_MESSAGE]: (state, message) => {
    state.message = message;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
