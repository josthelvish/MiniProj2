<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Gestão de Patrocinadores" />

      <b-row>
        <b-col cols="12" lg="10" offset-lg="1">
          <!-- MENU TOPO -->
          <nav class="page-actions mb-3" aria-label="Ações da página">
            <router-link
              :to="{ name: 'addSponsor' }"
              class="btn btn-outline-success mr-2 mt-2"
            >
              <i class="fas fa-plus-square" aria-hidden="true"></i> ADICIONAR
              PATROCINADOR
            </router-link>
            <router-link
              :to="{ name: 'admin' }"
              class="btn btn-outline-info mr-2 mt-2"
            >
              <i class="fas fa-bars" aria-hidden="true"></i> MENU PRINCIPAL
            </router-link>
          </nav>

          <p class="text-muted" aria-live="polite">
            {{ sponsors.length }}
            {{ sponsors.length === 1 ? "patrocinador" : "patrocinadores" }}
          </p>

          <!-- TABELA (Web) -->
          <table class="table table-striped d-none d-md-table">
            <caption class="sr-only">
              Lista de patrocinadores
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
                <th scope="col">TIPO</th>
                <th scope="col">EMAIL</th>
                <th scope="col">Nº ANIMAIS</th>
                <th scope="col">ATIVO</th>
                <th scope="col">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sponsor of sponsors" :key="sponsor._id">
                <th scope="row" class="pt-4">{{ sponsor.name }}</th>
                <td class="pt-4">{{ sponsorTypeLabel(sponsor.type) }}</td>
                <td class="pt-4">
                  <a
                    v-if="sponsor.contact && sponsor.contact.email"
                    :href="`mailto:${sponsor.contact.email}`"
                    >{{ sponsor.contact.email }}</a
                  >
                  <span v-else>—</span>
                </td>
                <td class="pt-4">{{ animalCount(sponsor) }}</td>
                <td class="pt-4">
                  <span
                    class="badge"
                    :class="
                      sponsor.active ? 'badge-success' : 'badge-secondary'
                    "
                    >{{ sponsor.active ? "SIM" : "NÃO" }}</span
                  >
                </td>
                <td>
                  <router-link
                    :to="{
                      name: 'editSponsor',
                      params: { sponsorId: sponsor._id }
                    }"
                    class="btn btn-outline-success mr-2 mt-2"
                  >
                    <i class="fas fa-edit" aria-hidden="true"></i> EDITAR
                  </router-link>
                  <button
                    type="button"
                    class="btn btn-outline-success mr-2 mt-2"
                    @click="viewSponsor(sponsor)"
                  >
                    <i class="fas fa-search" aria-hidden="true"></i> VER
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-danger mr-2 mt-2"
                    @click="removeSponsor(sponsor)"
                  >
                    <i class="fas fa-trash-alt" aria-hidden="true"></i> REMOVER
                  </button>
                </td>
              </tr>
              <tr v-if="!sponsors.length">
                <td colspan="6" class="text-center text-muted">
                  Ainda não há patrocinadores.
                </td>
              </tr>
            </tbody>
          </table>

          <!-- CARTÕES (Mobile) -->
          <section class="d-md-none" aria-label="Lista de patrocinadores">
            <article
              v-for="sponsor of sponsors"
              :key="sponsor._id"
              class="record-card"
              :aria-labelledby="`sponsor-${sponsor._id}`"
            >
              <h3 :id="`sponsor-${sponsor._id}`">{{ sponsor.name }}</h3>
              <p>
                {{ sponsorTypeLabel(sponsor.type) }} ·
                {{ animalCount(sponsor) }}
                {{ animalCount(sponsor) === 1 ? "animal" : "animais" }}
              </p>
              <p>
                Ativo:
                <span
                  class="badge"
                  :class="sponsor.active ? 'badge-success' : 'badge-secondary'"
                  >{{ sponsor.active ? "SIM" : "NÃO" }}</span
                >
              </p>
              <div class="record-actions">
                <router-link
                  :to="{
                    name: 'editSponsor',
                    params: { sponsorId: sponsor._id }
                  }"
                  class="btn btn-outline-success btn-sm"
                  >EDITAR</router-link
                >
                <button
                  type="button"
                  class="btn btn-outline-success btn-sm"
                  @click="viewSponsor(sponsor)"
                >
                  VER
                </button>
                <button
                  type="button"
                  class="btn btn-outline-danger btn-sm"
                  @click="removeSponsor(sponsor)"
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
import {
  FETCH_SPONSORS,
  REMOVE_SPONSOR
} from "@/store/sponsors/sponsor.constants";
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import { groupLabel, sponsorTypeLabel } from "@/utils/domain";
import { escapeHtml, formatDate } from "@/utils/format";
import { mapGetters } from "vuex";

export default {
  name: "ListSponsors",
  components: {
    HeaderPage
  },
  data() {
    return {
      sortType: 1
    };
  },
  computed: {
    ...mapGetters("sponsor", ["getSponsors", "getMessage"]),
    ...mapGetters("animal", ["getAnimalsBySponsorId"]),
    sponsors() {
      return [...this.getSponsors].sort(
        (a, b) => a.name.localeCompare(b.name, "pt") * this.sortType
      );
    }
  },
  methods: {
    sponsorTypeLabel,
    // carrega os patrocinadores e os animais (necessários para o Nº de animais)
    fetchData() {
      Promise.all([
        this.$store.dispatch(`sponsor/${FETCH_SPONSORS}`),
        this.$store.dispatch(`animal/${FETCH_ANIMALS}`)
      ]).catch(err => {
        this.$alert(`${err.message}`, "Erro", "error");
      });
    },
    sort() {
      this.sortType *= -1;
    },
    animalCount(sponsor) {
      return this.getAnimalsBySponsorId(sponsor._id).length;
    },
    viewSponsor(sponsor) {
      this.$fire({
        titleText: sponsor.name,
        html: this.generateTemplate(sponsor),
        confirmButtonText: "OK"
      });
    },
    // os valores são escapados: o alerta recebe HTML
    generateTemplate(sponsor) {
      const contact = sponsor.contact || {};
      const location = sponsor.location || {};
      const links = sponsor.links || {};
      const sponsorship = sponsor.sponsorship || {};
      const animals = this.getAnimalsBySponsorId(sponsor._id);
      const place = [location.city, location.district, location.country]
        .filter(Boolean)
        .join(", ");
      const amount =
        sponsorship.amount != null && sponsorship.amount !== ""
          ? `${Number(sponsorship.amount).toLocaleString("pt-PT")} €`
          : "—";
      const animalList = animals.length
        ? animals
            .map(a => `${escapeHtml(a.name)} (${groupLabel(a.group)})`)
            .join(", ")
        : "nenhum";
      return `
        <p>${escapeHtml(sponsor.description) || ""}</p>
        <p style="text-align:left">
          <b>Tipo:</b> ${escapeHtml(sponsorTypeLabel(sponsor.type))}<br>
          <b>Email:</b> ${escapeHtml(contact.email) || "—"}<br>
          <b>Telefone:</b> ${escapeHtml(contact.phone) || "—"}<br>
          <b>Localização:</b> ${escapeHtml(place) || "—"}<br>
          <b>Website:</b> ${escapeHtml(links.website) || "—"}<br>
          <b>Patrocínio:</b> ${formatDate(sponsorship.start_date)} a
            ${formatDate(sponsorship.end_date)} · ${amount}<br>
          <b>Ativo:</b> ${sponsor.active ? "Sim" : "Não"}<br>
          <b>Animais patrocinados (${animals.length}):</b> ${animalList}
        </p>`;
    },
    removeSponsor(sponsor) {
      const total = this.animalCount(sponsor);
      const detail =
        total > 0
          ? `Está associado a ${total} ${
              total === 1 ? "animal, que deixará" : "animais, que deixarão"
            } de o ter. Se sim, clique em OK`
          : "Se sim, clique em OK";
      this.$confirm(
        detail,
        `Deseja mesmo remover o patrocinador ${sponsor.name}?`,
        "warning",
        { confirmButtonText: "OK", cancelButtonText: "Cancelar" }
      ).then(
        () => {
          this.$store.dispatch(`sponsor/${REMOVE_SPONSOR}`, sponsor._id).then(
            () => {
              this.$alert(this.getMessage, "Patrocinador removido!", "success");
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
