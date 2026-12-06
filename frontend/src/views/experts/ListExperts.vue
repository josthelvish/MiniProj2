<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Gestão de Especialistas" />

      <b-row>
        <b-col cols="12" lg="10" offset-lg="1">
          <!-- MENU TOPO -->
          <nav class="page-actions mb-3" aria-label="Ações da página">
            <router-link
              :to="{ name: 'addExpert' }"
              class="btn btn-outline-success mr-2 mt-2"
            >
              <i class="fas fa-plus-square" aria-hidden="true"></i> ADICIONAR
              ESPECIALISTA
            </router-link>
            <router-link
              :to="{ name: 'admin' }"
              class="btn btn-outline-info mr-2 mt-2"
            >
              <i class="fas fa-bars" aria-hidden="true"></i> MENU PRINCIPAL
            </router-link>
          </nav>

          <p class="text-muted" aria-live="polite">
            {{ experts.length }}
            {{ experts.length === 1 ? "especialista" : "especialistas" }}
          </p>

          <!-- TABELA (Web) -->
          <table class="table table-striped d-none d-md-table">
            <caption class="sr-only">
              Lista de especialistas
            </caption>
            <thead class="thead-dark">
              <tr>
                <th
                  scope="col"
                  :aria-sort="sortType === 1 ? 'ascending' : 'descending'"
                >
                  <button type="button" class="sort-button" @click="sort()">
                    NOME
                    <i
                      :class="
                        sortType === 1 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'
                      "
                      aria-hidden="true"
                    ></i>
                  </button>
                </th>
                <th scope="col">GRUPO</th>
                <th scope="col">INSTITUIÇÃO</th>
                <th scope="col">
                  <abbr title="Calculado: número de animais do mesmo grupo"
                    >Nº ANIMAIS</abbr
                  >
                </th>
                <th scope="col">ATIVO</th>
                <th scope="col">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="expert of experts" :key="expert._id">
                <th scope="row" class="pt-4">{{ expert.name }}</th>
                <td class="pt-4">
                  <span class="badge badge-group">{{
                    groupLabel(expert.group)
                  }}</span>
                </td>
                <td class="pt-4">{{ expert.institution || "—" }}</td>
                <td class="pt-4">{{ animalCount(expert) }}</td>
                <td class="pt-4">
                  <span
                    class="badge"
                    :class="expert.active ? 'badge-success' : 'badge-secondary'"
                    >{{ expert.active ? "SIM" : "NÃO" }}</span
                  >
                </td>
                <td>
                  <router-link
                    :to="{
                      name: 'editExpert',
                      params: { expertId: expert._id }
                    }"
                    class="btn btn-outline-success mr-2 mt-2"
                  >
                    <i class="fas fa-edit" aria-hidden="true"></i> EDITAR
                  </router-link>
                  <button
                    type="button"
                    class="btn btn-outline-success mr-2 mt-2"
                    @click="viewExpert(expert)"
                  >
                    <i class="fas fa-search" aria-hidden="true"></i> VER
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-danger mr-2 mt-2"
                    @click="removeExpert(expert)"
                  >
                    <i class="fas fa-trash-alt" aria-hidden="true"></i> REMOVER
                  </button>
                </td>
              </tr>
              <tr v-if="!experts.length">
                <td colspan="6" class="text-center text-muted">
                  Ainda não há especialistas.
                </td>
              </tr>
            </tbody>
          </table>

          <!-- CARTÕES (Mobile) -->
          <section class="d-md-none" aria-label="Lista de especialistas">
            <article
              v-for="expert of experts"
              :key="expert._id"
              class="record-card"
              :aria-labelledby="`expert-${expert._id}`"
            >
              <h3 :id="`expert-${expert._id}`">{{ expert.name }}</h3>
              <p>
                <span class="badge badge-group">{{
                  groupLabel(expert.group)
                }}</span>
                · {{ animalCount(expert) }}
                {{ animalCount(expert) === 1 ? "animal" : "animais" }}
              </p>
              <p>{{ expert.institution || "—" }}</p>
              <p>
                Ativo:
                <span
                  class="badge"
                  :class="expert.active ? 'badge-success' : 'badge-secondary'"
                  >{{ expert.active ? "SIM" : "NÃO" }}</span
                >
              </p>
              <div class="record-actions">
                <router-link
                  :to="{ name: 'editExpert', params: { expertId: expert._id } }"
                  class="btn btn-outline-success btn-sm"
                  >EDITAR</router-link
                >
                <button
                  type="button"
                  class="btn btn-outline-success btn-sm"
                  @click="viewExpert(expert)"
                >
                  VER
                </button>
                <button
                  type="button"
                  class="btn btn-outline-danger btn-sm"
                  @click="removeExpert(expert)"
                >
                  REMOVER
                </button>
              </div>
            </article>
          </section>
        </b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import HeaderPage from "@/components/HeaderPage.vue";
import { FETCH_EXPERTS, REMOVE_EXPERT } from "@/store/experts/expert.constants";
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import { groupLabel } from "@/utils/domain";
import { escapeHtml } from "@/utils/format";
import { mapGetters } from "vuex";

export default {
  name: "ListExperts",
  components: {
    HeaderPage
  },
  data() {
    return {
      sortType: 1
    };
  },
  computed: {
    ...mapGetters("expert", ["getExperts", "getMessage"]),
    ...mapGetters("animal", ["getAnimalsByGroup"]),
    experts() {
      return [...this.getExperts].sort(
        (a, b) => a.name.localeCompare(b.name, "pt") * this.sortType
      );
    }
  },
  methods: {
    groupLabel,
    // carrega os especialistas e os animais (necessários para o Nº de animais)
    fetchData() {
      Promise.all([
        this.$store.dispatch(`expert/${FETCH_EXPERTS}`),
        this.$store.dispatch(`animal/${FETCH_ANIMALS}`)
      ]).catch(err => {
        this.$alert(`${err.message}`, "Erro", "error");
      });
    },
    sort() {
      this.sortType *= -1;
    },
    // relação calculada: animais do mesmo grupo
    animalCount(expert) {
      return this.getAnimalsByGroup(expert.group).length;
    },
    viewExpert(expert) {
      this.$fire({
        titleText: expert.name,
        html: this.generateTemplate(expert),
        confirmButtonText: "OK"
      });
    },
    // os valores são escapados: o alerta recebe HTML
    generateTemplate(expert) {
      const contact = expert.contact || {};
      const location = expert.location || {};
      const links = expert.links || {};
      const animals = this.getAnimalsByGroup(expert.group);
      const place = [location.city, location.district, location.country]
        .filter(Boolean)
        .join(", ");
      const animalList = animals.length
        ? animals.map(a => escapeHtml(a.name)).join(", ")
        : "nenhum";
      return `
        <p>${escapeHtml(expert.description) || ""}</p>
        <p style="text-align:left">
          <b>Grupo:</b> ${groupLabel(expert.group)}<br>
          <b>Grau académico:</b> ${escapeHtml(expert.degree) || "—"}<br>
          <b>Instituição:</b> ${escapeHtml(expert.institution) || "—"}<br>
          <b>Email:</b> ${escapeHtml(contact.email) || "—"}<br>
          <b>Telefone:</b> ${escapeHtml(contact.phone) || "—"}<br>
          <b>Localização:</b> ${escapeHtml(place) || "—"}<br>
          <b>Website:</b> ${escapeHtml(links.website) || "—"}<br>
          <b>ORCID:</b> ${escapeHtml(links.orcid) || "—"}<br>
          <b>Ativo:</b> ${expert.active ? "Sim" : "Não"}<br>
          <b>Animais do grupo (${animals.length}):</b> ${animalList}
        </p>`;
    },
    removeExpert(expert) {
      this.$confirm(
        "Se sim, clique em OK",
        `Deseja mesmo remover o especialista ${expert.name}?`,
        "warning",
        { confirmButtonText: "OK", cancelButtonText: "Cancelar" }
      ).then(
        () => {
          this.$store.dispatch(`expert/${REMOVE_EXPERT}`, expert._id).then(
            () => {
              this.$alert(this.getMessage, "Especialista removido!", "success");
              this.fetchData();
            },
            err => {
              this.$alert(`${err.message}`, "Erro", "error");
            }
          );
        },
        () => {
          this.$alert("Remoção cancelada!", "Informação", "info");
        }
      );
    }
  },
  created() {
    this.fetchData();
  }
};
</script>

<style scoped>
.sort-button {
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  padding: 0;
  cursor: pointer;
}
.badge-group {
  background-color: #2c3e50;
  color: #fff;
  text-transform: uppercase;
}
.record-card {
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  padding: 1rem;
  margin-bottom: 1rem;
}
.record-card h3 {
  font-size: 1.1rem;
  font-weight: 700;
  color: #2c3e50;
}
.record-card p {
  color: #6c757d;
  margin-bottom: 0.35rem;
}
.record-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.record-actions .btn {
  flex: 1 1 auto;
}
@media (max-width: 767.98px) {
  .page-actions .btn {
    display: block;
    width: 100%;
  }
}
</style>
