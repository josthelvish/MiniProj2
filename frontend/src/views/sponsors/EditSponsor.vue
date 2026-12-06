<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Editar Patrocinador" />
      <b-row>
        <b-col cols="12" lg="8" offset-lg="2">
          <SponsorForm
            v-if="sponsor"
            :sponsor="sponsor"
            submit-label="ATUALIZAR"
            @submit="update"
          >
            <AssociatedAnimals
              v-model="animalIds"
              :animals="getAnimals"
              legend="Animais patrocinados"
            />
          </SponsorForm>
        </b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import HeaderPage from "@/components/HeaderPage.vue";
import SponsorForm from "@/components/SponsorForm.vue";
import AssociatedAnimals from "@/components/AssociatedAnimals.vue";
import {
  EDIT_SPONSOR,
  SET_SPONSOR_ANIMALS
} from "@/store/sponsors/sponsor.constants";
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "EditSponsor",
  components: {
    HeaderPage,
    SponsorForm,
    AssociatedAnimals
  },
  data() {
    return {
      sponsor: null,
      // _id dos animais patrocinados (editados pelo componente "Animais associados")
      animalIds: []
    };
  },
  computed: {
    ...mapGetters("sponsor", ["getSponsorById", "getMessage"]),
    ...mapGetters("animal", ["getAnimals", "getAnimalsBySponsorId"])
  },
  methods: {
    // grava os dados do patrocinador e depois a lista de animais patrocinados
    update(payload) {
      let message = "";
      this.$store
        .dispatch(`sponsor/${EDIT_SPONSOR}`, payload)
        .then(() => {
          message = this.getMessage;
          return this.$store.dispatch(`sponsor/${SET_SPONSOR_ANIMALS}`, {
            id: payload._id,
            animals: this.animalIds
          });
        })
        .then(() => {
          this.$alert(message, "Patrocinador atualizado!", "success");
          router.push({ name: "listSponsors" });
        })
        .catch(err => {
          this.$alert(`${err.message}`, "Erro", "error");
        });
    }
  },
  created() {
    const id = this.$route.params.sponsorId;
    const sponsor = this.getSponsorById(id);
    // ex.: página recarregada ou aberta pelo endereço, com a store vazia
    if (!sponsor) {
      router.push({ name: "listSponsors" });
      return;
    }
    const loadAnimals = this.getAnimals.length
      ? Promise.resolve()
      : this.$store.dispatch(`animal/${FETCH_ANIMALS}`);
    loadAnimals.then(
      () => {
        this.animalIds = this.getAnimalsBySponsorId(id).map(a => a._id);
        this.sponsor = sponsor;
      },
      err => {
        this.$alert(`${err.message}`, "Erro", "error");
      }
    );
  }
};
</script>
